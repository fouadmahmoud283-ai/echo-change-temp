import { useState } from 'react';
import { storage } from '../lib/api';

interface FileInfo {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  url: string;
  isPublic: boolean;
}

interface UploadOptions {
  bucket?: string;
  path?: string;
  isPublic?: boolean;
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const upload = async (file: File, options?: UploadOptions): Promise<FileInfo | null> => {
    setUploading(true);
    setProgress(0);
    setError(null);
    
    try {
      const { data, error } = await storage.upload(file, options);
      
      if (error) {
        setError(error.message);
        return null;
      }
      
      setProgress(100);
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  };
  
  const uploadMultiple = async (files: File[], options?: UploadOptions): Promise<FileInfo[]> => {
    setUploading(true);
    setProgress(0);
    setError(null);
    
    try {
      const { data, error } = await storage.uploadMultiple(files, options);
      
      if (error) {
        setError(error.message);
        return [];
      }
      
      setProgress(100);
      return data || [];
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
      return [];
    } finally {
      setUploading(false);
    }
  };
  
  return {
    upload,
    uploadMultiple,
    uploading,
    progress,
    error,
  };
}

export function useFileList(bucket?: string, prefix?: string) {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const refresh = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await storage.list({ bucket, prefix });
      
      if (error) {
        setError(error.message);
      } else {
        setFiles(data || []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load files');
    } finally {
      setLoading(false);
    }
  };
  
  const deleteFile = async (fileId: string) => {
    const { error } = await storage.delete(fileId);
    if (!error) {
      setFiles(files.filter(f => f.id !== fileId));
    }
    return { error };
  };
  
  return {
    files,
    loading,
    error,
    refresh,
    deleteFile,
  };
}

export default { useFileUpload, useFileList };
