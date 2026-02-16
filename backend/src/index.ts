import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes/index.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { storageRouter } from './routes/storage.js';
import apiRouter from './routes/api.js';
import rpcRouter from './routes/rpc.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { setupGracefulShutdown } from './utils/shutdown.js';
import { setupSwagger } from './lib/swagger.js';


const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for API
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
const corsOrigins = process.env.CORS_ORIGINS 
  ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
  : ["http://localhost:8080","http://localhost:5173","http://localhost:3001"];

app.use(cors({
  origin: corsOrigins.length === 1 && corsOrigins[0] === '*' ? '*' : corsOrigins,
  methods: ["GET","POST","PUT","DELETE","OPTIONS"],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'x-api-key',
    'Accept',
    'Accept-Language',
    'Content-Language',
  ],
  exposedHeaders: ['Content-Range', 'X-Total-Count', 'X-Page', 'X-Page-Size'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 900000,
  max: process.env.RATE_LIMIT ? parseInt(process.env.RATE_LIMIT) : 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'development',
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.text({ type: 'text/*' }));
app.use(express.raw({ type: 'application/octet-stream', limit: '50mb' }));

// Request logging
app.use(requestLogger);

// Setup API documentation
setupSwagger(app);

// Health routes
app.use(healthRouter);

// Auth routes (self-hosted JWT authentication)
app.use('/auth', authRouter);

// Storage routes (file upload/download)
app.use('/storage', storageRouter);

// Database REST API (PostgREST-compatible)
app.use('/api/rpc', rpcRouter);  // RPC functions first (more specific path)
app.use('/api', apiRouter);       // Dynamic table REST API

// Mount API routes (converted edge functions)
const basePath = process.env.BASE_PATH ?? '/functions/v1';
app.use(basePath, routes);

// Root info
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Express Backend (Self-Hosted)',
    version: process.env.npm_package_version || '1.0.0',
    basePath,
    mode: 'self-hosted',
    docs: '/api-docs',
    endpoints: {
      auth: '/auth',
      storage: '/storage',
      functions: basePath,
      database: '/api',
      rpc: '/api/rpc',
      health: '/health',
    },
  });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', path: req.path });
});

/**
 * Sync users to profiles table on startup
 * Ensures FK constraints work for tables referencing profiles
 */
async function syncUsersToProfiles() {
  try {
    // Check if profiles table exists
    if (!(prisma as any).profiles) {
      return;
    }
    
    // Get all users without a profile
    const users = await prisma.user.findMany();
    
    for (const user of users) {
      try {
        // Check if profile exists (by id or user_id)
        const existingById = await (prisma as any).profiles.findUnique({ where: { id: user.id } }).catch(() => null);
        const existingByUserId = await (prisma as any).profiles.findFirst({ where: { user_id: user.id } }).catch(() => null);
        
        if (!existingById && !existingByUserId) {
          await (prisma as any).profiles.create({
            data: {
              id: user.id,
              user_id: user.id,
              name: user.fullName || user.email,
              created_at: user.createdAt,
              updated_at: new Date(),
            },
          });
          console.log(`✓ Created profile for user: ${user.email}`);
        }
      } catch (err) {
        // Skip if profile creation fails (might be schema mismatch)
      }
    }
  } catch (err) {
    console.warn('Profile sync skipped:', err instanceof Error ? err.message : err);
  }
}

// Start server
const port = Number(process.env.PORT ?? 3001);

// Sync users to profiles before starting
syncUsersToProfiles().then(() => {
  const server = app.listen(port, () => {
    console.log(`
🚀 Self-Hosted Express server running!
   Local:    http://localhost:${port}
   API:      http://localhost:${port}${basePath}
   Database: http://localhost:${port}/api
   Auth:     http://localhost:${port}/auth
   Storage:  http://localhost:${port}/storage
   Health:   http://localhost:${port}/health
   Docs:     http://localhost:${port}/api-docs

📦 Mode: Self-Hosted (PostgreSQL + JWT Auth + File Storage)
    `);
  });

  // Setup graceful shutdown
  setupGracefulShutdown(server);
});
