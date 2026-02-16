import { Router } from 'express';
import { checkDatabaseHealth } from '../lib/db-utils.js';

export const healthRouter = Router();

interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  checks: {
    database: { status: 'up' | 'down'; latency?: number };
    memory: { used: number; total: number; percentage: number };
  };
}

healthRouter.get('/health', async (req, res) => {
  const startTime = Date.now();
  
  // Check database
  const dbHealthy = await checkDatabaseHealth();
  const dbLatency = Date.now() - startTime;
  
  // Check memory
  const memUsage = process.memoryUsage();
  const memTotal = require('os').totalmem();
  const memUsed = memTotal - require('os').freemem();
  const memPercentage = Math.round((memUsed / memTotal) * 100);
  
  const status: HealthStatus = {
    status: dbHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    version: process.env.npm_package_version || '1.0.0',
    checks: {
      database: {
        status: dbHealthy ? 'up' : 'down',
        latency: dbLatency,
      },
      memory: {
        used: Math.round(memUsed / 1024 / 1024),
        total: Math.round(memTotal / 1024 / 1024),
        percentage: memPercentage,
      },
    },
  };
  
  const httpStatus = status.status === 'healthy' ? 200 : 
                     status.status === 'degraded' ? 200 : 503;
  
  res.status(httpStatus).json(status);
});

// Liveness probe (simple check)
healthRouter.get('/health/live', (req, res) => {
  res.json({ status: 'ok' });
});

// Readiness probe (with dependency checks)
healthRouter.get('/health/ready', async (req, res) => {
  const dbHealthy = await checkDatabaseHealth();
  
  if (dbHealthy) {
    res.json({ status: 'ready' });
  } else {
    res.status(503).json({ status: 'not ready', reason: 'database unavailable' });
  }
});
