import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { storage, StorageError } from '../services/storage.js';
import { authMiddleware, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max
  },
});

/**
 * POST /storage/upload
 * Upload a file
 */
router.post('/upload', authMiddleware, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file provided',
        code: 'NO_FILE',
      });
    }
    
    const { bucket, path: filePath, isPublic } = req.body;
    
    const fileInfo = await storage.upload(req.file.buffer, {
      bucket,
      path: filePath,
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      isPublic: isPublic === 'true',
      userId: req.user?.userId,
    });
    
    res.status(201).json(fileInfo);
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * POST /storage/upload-multiple
 * Upload multiple files
 */
router.post('/upload-multiple', authMiddleware, upload.array('files', 10), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        error: 'No files provided',
        code: 'NO_FILES',
      });
    }
    
    const { bucket, path: filePath, isPublic } = req.body;
    
    const results = await Promise.all(
      files.map(file => storage.upload(file.buffer, {
        bucket,
        path: filePath,
        filename: file.originalname,
        contentType: file.mimetype,
        isPublic: isPublic === 'true',
        userId: req.user?.userId,
      }))
    );
    
    res.status(201).json(results);
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /storage/download/:id
 * Download a file (with optional signed URL verification)
 */
router.get('/download/:id', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { expires, signature } = req.query;
    
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id } });
    
    if (!fileRecord) {
      return res.status(404).json({
        error: 'File not found',
        code: 'FILE_NOT_FOUND',
      });
    }
    
    // Check access
    if (!fileRecord.isPublic) {
      // If not public, require either auth or valid signature
      if (!req.user && !(expires && signature)) {
        return res.status(401).json({
          error: 'Authentication required',
          code: 'UNAUTHORIZED',
        });
      }
      
      // Verify signed URL
      if (expires && signature) {
        const expectedSig = crypto
          .createHmac('sha256', process.env.JWT_SECRET || 'storage-secret')
          .update(`${id}:${expires}`)
          .digest('hex');
        
        if (signature !== expectedSig || parseInt(expires as string) < Date.now()) {
          return res.status(403).json({
            error: 'Invalid or expired signature',
            code: 'INVALID_SIGNATURE',
          });
        }
      }
      // Check ownership if using auth
      else if (req.user && fileRecord.userId !== req.user.userId) {
        return res.status(403).json({
          error: 'Access denied',
          code: 'FORBIDDEN',
        });
      }
    }
    
    const { buffer, info } = await storage.download(id);
    
    res.setHeader('Content-Type', info.mimeType);
    res.setHeader('Content-Length', info.size);
    res.setHeader('Content-Disposition', `attachment; filename="${info.filename}"`);
    res.send(buffer);
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /storage/public/:id
 * Serve public files (or files through signed URL)
 */
router.get('/public/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { expires, signature } = req.query;
    
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id } });
    
    if (!fileRecord) {
      return res.status(404).json({
        error: 'File not found',
        code: 'FILE_NOT_FOUND',
      });
    }
    
    // Check if public or has valid signature
    if (!fileRecord.isPublic) {
      if (!(expires && signature)) {
        return res.status(403).json({
          error: 'File is not public',
          code: 'NOT_PUBLIC',
        });
      }
      
      const expectedSig = crypto
        .createHmac('sha256', process.env.JWT_SECRET || 'storage-secret')
        .update(`${id}:${expires}`)
        .digest('hex');
      
      if (signature !== expectedSig || parseInt(expires as string) < Date.now()) {
        return res.status(403).json({
          error: 'Invalid or expired signature',
          code: 'INVALID_SIGNATURE',
        });
      }
    }
    
    const { buffer, info } = await storage.download(id);
    
    res.setHeader('Content-Type', info.mimeType);
    res.setHeader('Content-Length', info.size);
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.send(buffer);
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /storage/signed-url/:id
 * Get a signed URL for temporary access
 */
router.get('/signed-url/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const expiresIn = parseInt(req.query.expiresIn as string) || 3600;
    
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id } });
    
    if (!fileRecord) {
      return res.status(404).json({
        error: 'File not found',
        code: 'FILE_NOT_FOUND',
      });
    }
    
    // Check ownership
    if (fileRecord.userId !== req.user?.userId && !fileRecord.isPublic) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
      });
    }
    
    const url = await storage.getSignedUrl(id, expiresIn);
    
    res.json({ url, expiresIn });
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /storage/list
 * List files in a bucket
 */
router.get('/list', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bucket, prefix } = req.query;
    
    // Only list user's files
    const files = await prisma.fileStorage.findMany({
      where: {
        userId: req.user?.userId,
        ...(bucket ? { bucket: bucket as string } : {}),
        ...(prefix ? { path: { startsWith: prefix as string } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
    
    res.json(files);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /storage/:id
 * Delete a file
 */
router.delete('/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id } });
    
    if (!fileRecord) {
      return res.status(404).json({
        error: 'File not found',
        code: 'FILE_NOT_FOUND',
      });
    }
    
    // Check ownership
    if (fileRecord.userId !== req.user?.userId) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
      });
    }
    
    await storage.delete(id);
    
    res.status(204).send();
  } catch (error) {
    if (error instanceof StorageError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    next(error);
  }
});

/**
 * GET /storage/info/:id
 * Get file metadata
 */
router.get('/info/:id', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    
    const fileRecord = await prisma.fileStorage.findUnique({ where: { id } });
    
    if (!fileRecord) {
      return res.status(404).json({
        error: 'File not found',
        code: 'FILE_NOT_FOUND',
      });
    }
    
    // Check access
    if (!fileRecord.isPublic && fileRecord.userId !== req.user?.userId) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'FORBIDDEN',
      });
    }
    
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    
    res.json({
      id: fileRecord.id,
      bucket: fileRecord.bucket,
      path: fileRecord.path,
      filename: fileRecord.filename,
      mimeType: fileRecord.mimeType,
      size: fileRecord.size,
      isPublic: fileRecord.isPublic,
      url: `${baseUrl}/storage/public/${fileRecord.id}`,
      createdAt: fileRecord.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

export { router as storageRouter };
