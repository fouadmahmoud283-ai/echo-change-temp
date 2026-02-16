import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { Client as MinioClient } from 'minio';
import prisma from '../lib/prisma.js';
import mime from 'mime-types';

// Storage configuration
const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER || 'both';
const LOCAL_STORAGE_PATH = process.env.LOCAL_STORAGE_PATH || './uploads';

// MinIO configuration
const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT || 'localhost';
const MINIO_PORT = parseInt(process.env.MINIO_PORT || '9000');
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY || 'minioadmin';
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY || 'minioadmin';
const MINIO_USE_SSL = process.env.MINIO_USE_SSL === 'true';
const DEFAULT_BUCKET = process.env.STORAGE_BUCKET || 'files';

// Lazy-loaded MinIO client
let minioClient: MinioClient | null = null;

function getMinioClient(): MinioClient {
  if (!minioClient) {
    minioClient = new MinioClient({
      endPoint: MINIO_ENDPOINT,
      port: MINIO_PORT,
      useSSL: MINIO_USE_SSL,
      accessKey: MINIO_ACCESS_KEY,
      secretKey: MINIO_SECRET_KEY,
    });
  }
  return minioClient;
}

export interface UploadOptions {
  bucket?: string;
  path?: string;
  filename?: string;
  contentType?: string;
  isPublic?: boolean;
  userId?: string;
  metadata?: Record<string, string>;
}

export interface FileInfo {
  id: string;
  bucket: string;
  path: string;
  filename: string;
  mimeType: string;
  size: number;
  provider: string;
  isPublic: boolean;
  url: string;
  createdAt: Date;
}

export interface StorageProvider {
  upload(buffer: Buffer, options: UploadOptions): Promise<FileInfo>;
  download(fileId: string): Promise<{ buffer: Buffer; info: FileInfo }>;
  delete(fileId: string): Promise<void>;
  getSignedUrl(fileId: string, expiresIn?: number): Promise<string>;
  list(bucket?: string, prefix?: string): Promise<FileInfo[]>;
}

/**
 * Generate a unique storage key
 */
function generateStorageKey(filename: string): string {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(filename);
  const base = path.basename(filename, ext).slice(0, 32).replace(/[^a-zA-Z0-9-_]/g, '_');
  return `${timestamp}-${random}-${base}${ext}`;
}

/**
 * Local filesystem storage provider
 */
class LocalStorageProvider implements StorageProvider {
  private basePath: string;
  
  constructor(basePath: string = LOCAL_STORAGE_PATH) {
    this.basePath = path.resolve(basePath);
  }
  
  async ensureBucket(bucket: string): Promise<void> {
    const bucketPath = path.join(this.basePath, bucket);
    await fs.mkdir(bucketPath, { recursive: true });
  }
  
  async upload(buffer: Buffer, options: UploadOptions): Promise<FileInfo> {
    const bucket = options.bucket || DEFAULT_BUCKET;
    const subPath = options.path || '';
    const filename = options.filename || 'unnamed';
    const storageKey = generateStorageKey(filename);
    
    // Ensure directory exists
    const fullDir = path.join(this.basePath, bucket, subPath);
    await fs.mkdir(fullDir, { recursive: true });
    
    // Write file
    const fullPath = path.join(fullDir, storageKey);
    await fs.writeFile(fullPath, buffer);
    
    // Detect mime type
    const mimeType = options.contentType || mime.lookup(filename) || 'application/octet-stream';
    
    // Store metadata in database
    const fileRecord = await prisma.fileStorage.create({
      data: {
        bucket,
        path: subPath,
        filename,
        mimeType,
        size: buffer.length,
        provider: 'local',
        storageKey: path.join(subPath, storageKey),
        userId: options.userId,
        isPublic: options.isPublic || false,
      },
    });
    
    return {
      id: fileRecord.id,
      bucket: fileRecord.bucket,
      path: fileRecord.path,
      filename: fileRecord.filename,
      mimeType: fileRecord.mimeType,
      size: fileRecord.size,
      provider: 'local',
      isPublic: fileRecord.isPublic,
      url: this.getPublicUrl(fileRecord.id),
      createdAt: fileRecord.createdAt,
    };
  }
  
  async download(fileId: string): Promise<{ buffer: Buffer; info: FileInfo }> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    const fullPath = path.join(this.basePath, fileRecord.bucket, fileRecord.storageKey);
    
    try {
      const buffer = await fs.readFile(fullPath);
      
      return {
        buffer,
        info: {
          id: fileRecord.id,
          bucket: fileRecord.bucket,
          path: fileRecord.path,
          filename: fileRecord.filename,
          mimeType: fileRecord.mimeType,
          size: fileRecord.size,
          provider: 'local',
          isPublic: fileRecord.isPublic,
          url: this.getPublicUrl(fileRecord.id),
          createdAt: fileRecord.createdAt,
        },
      };
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new StorageError('File not found on disk', 'FILE_MISSING', 404);
      }
      throw error;
    }
  }
  
  async delete(fileId: string): Promise<void> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    const fullPath = path.join(this.basePath, fileRecord.bucket, fileRecord.storageKey);
    
    try {
      await fs.unlink(fullPath);
    } catch (error: any) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
    
    await prisma.fileStorage.delete({ where: { id: fileId } });
  }
  
  async getSignedUrl(fileId: string, expiresIn: number = 3600): Promise<string> {
    // For local storage, we generate a temporary token
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    // Create a signed token (simple approach - you may want to use JWT for more security)
    const expires = Date.now() + (expiresIn * 1000);
    const signature = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'storage-secret')
      .update(`${fileId}:${expires}`)
      .digest('hex');
    
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    return `${baseUrl}/storage/download/${fileId}?expires=${expires}&signature=${signature}`;
  }
  
  async list(bucket?: string, prefix?: string): Promise<FileInfo[]> {
    const where: any = {};
    if (bucket) where.bucket = bucket;
    if (prefix) where.path = { startsWith: prefix };
    where.provider = 'local';
    
    const files = await prisma.fileStorage.findMany({ where });
    
    return files.map(f => ({
      id: f.id,
      bucket: f.bucket,
      path: f.path,
      filename: f.filename,
      mimeType: f.mimeType,
      size: f.size,
      provider: 'local',
      isPublic: f.isPublic,
      url: this.getPublicUrl(f.id),
      createdAt: f.createdAt,
    }));
  }
  
  getPublicUrl(fileId: string): string {
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    return `${baseUrl}/storage/public/${fileId}`;
  }
  
  getBasePath(): string {
    return this.basePath;
  }
}

/**
 * MinIO (S3-compatible) storage provider
 */
class MinioStorageProvider implements StorageProvider {
  private client: MinioClient;
  
  constructor() {
    this.client = getMinioClient();
  }
  
  async ensureBucket(bucket: string): Promise<void> {
    const exists = await this.client.bucketExists(bucket);
    if (!exists) {
      await this.client.makeBucket(bucket);
      console.log(`Created MinIO bucket: ${bucket}`);
    }
  }
  
  async upload(buffer: Buffer, options: UploadOptions): Promise<FileInfo> {
    const bucket = options.bucket || DEFAULT_BUCKET;
    const subPath = options.path || '';
    const filename = options.filename || 'unnamed';
    const storageKey = path.join(subPath, generateStorageKey(filename));
    
    // Ensure bucket exists
    await this.ensureBucket(bucket);
    
    // Detect mime type
    const mimeType = options.contentType || mime.lookup(filename) || 'application/octet-stream';
    
    // Upload to MinIO
    await this.client.putObject(bucket, storageKey, buffer, buffer.length, {
      'Content-Type': mimeType,
      ...options.metadata,
    });
    
    // Store metadata in database
    const fileRecord = await prisma.fileStorage.create({
      data: {
        bucket,
        path: subPath,
        filename,
        mimeType,
        size: buffer.length,
        provider: 'minio',
        storageKey,
        userId: options.userId,
        isPublic: options.isPublic || false,
      },
    });
    
    return {
      id: fileRecord.id,
      bucket: fileRecord.bucket,
      path: fileRecord.path,
      filename: fileRecord.filename,
      mimeType: fileRecord.mimeType,
      size: fileRecord.size,
      provider: 'minio',
      isPublic: fileRecord.isPublic,
      url: await this.getPublicUrl(fileRecord.id),
      createdAt: fileRecord.createdAt,
    };
  }
  
  async download(fileId: string): Promise<{ buffer: Buffer; info: FileInfo }> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    try {
      const stream = await this.client.getObject(fileRecord.bucket, fileRecord.storageKey);
      const chunks: Buffer[] = [];
      
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      
      return {
        buffer: Buffer.concat(chunks),
        info: {
          id: fileRecord.id,
          bucket: fileRecord.bucket,
          path: fileRecord.path,
          filename: fileRecord.filename,
          mimeType: fileRecord.mimeType,
          size: fileRecord.size,
          provider: 'minio',
          isPublic: fileRecord.isPublic,
          url: await this.getPublicUrl(fileRecord.id),
          createdAt: fileRecord.createdAt,
        },
      };
    } catch (error: any) {
      if (error.code === 'NoSuchKey') {
        throw new StorageError('File not found in storage', 'FILE_MISSING', 404);
      }
      throw error;
    }
  }
  
  async delete(fileId: string): Promise<void> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    await this.client.removeObject(fileRecord.bucket, fileRecord.storageKey);
    await prisma.fileStorage.delete({ where: { id: fileId } });
  }
  
  async getSignedUrl(fileId: string, expiresIn: number = 3600): Promise<string> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    return this.client.presignedGetObject(fileRecord.bucket, fileRecord.storageKey, expiresIn);
  }
  
  async list(bucket?: string, prefix?: string): Promise<FileInfo[]> {
    const where: any = {};
    if (bucket) where.bucket = bucket;
    if (prefix) where.path = { startsWith: prefix };
    where.provider = 'minio';
    
    const files = await prisma.fileStorage.findMany({ where });
    
    return Promise.all(files.map(async f => ({
      id: f.id,
      bucket: f.bucket,
      path: f.path,
      filename: f.filename,
      mimeType: f.mimeType,
      size: f.size,
      provider: 'minio',
      isPublic: f.isPublic,
      url: await this.getPublicUrl(f.id),
      createdAt: f.createdAt,
    })));
  }
  
  async getPublicUrl(fileId: string): Promise<string> {
    // For MinIO, public URLs go through our backend or use presigned URLs
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    return `${baseUrl}/storage/public/${fileId}`;
  }
}

/**
 * Get the appropriate storage provider based on configuration
 */
export function getStorageProvider(provider?: string): StorageProvider {
  const p = provider || STORAGE_PROVIDER;
  
  if (p === 'minio') {
    return new MinioStorageProvider();
  }
  
  return new LocalStorageProvider();
}

// Default export - uses configured provider
export const storage = {
  local: new LocalStorageProvider(),
  minio: STORAGE_PROVIDER === 'minio' || STORAGE_PROVIDER === 'both' 
    ? new MinioStorageProvider() 
    : null,
  
  /**
   * Upload a file using the default provider
   */
  async upload(buffer: Buffer, options: UploadOptions): Promise<FileInfo> {
    const provider = getStorageProvider();
    return provider.upload(buffer, options);
  },
  
  /**
   * Download a file
   */
  async download(fileId: string): Promise<{ buffer: Buffer; info: FileInfo }> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    const provider = getStorageProvider(fileRecord.provider);
    return provider.download(fileId);
  },
  
  /**
   * Delete a file
   */
  async delete(fileId: string): Promise<void> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    const provider = getStorageProvider(fileRecord.provider);
    return provider.delete(fileId);
  },
  
  /**
   * Get a signed/temporary URL for a file
   */
  async getSignedUrl(fileId: string, expiresIn?: number): Promise<string> {
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id: fileId } });
    if (!fileRecord) {
      throw new StorageError('File not found', 'FILE_NOT_FOUND', 404);
    }
    
    const provider = getStorageProvider(fileRecord.provider);
    return provider.getSignedUrl(fileId, expiresIn);
  },
  
  /**
   * List files in a bucket
   */
  async list(bucket?: string, prefix?: string): Promise<FileInfo[]> {
    const provider = getStorageProvider();
    return provider.list(bucket, prefix);
  },
};

/**
 * Custom Storage Error class
 */
export class StorageError extends Error {
  code: string;
  statusCode: number;
  
  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
