import cluster from 'cluster';
import os from 'os';

const numCPUs = os.cpus().length;

/**
 * Setup cluster mode for multi-core scaling
 * 
 * Usage: 
 *   import { setupCluster } from './utils/cluster';
 *   if (setupCluster()) {
 *     // Worker code - start your server here
 *     startServer();
 *   }
 */
export function setupCluster(workers: number = numCPUs): boolean {
  if (cluster.isPrimary) {
    console.log(`🚀 Primary ${process.pid} is running`);
    console.log(`🔧 Forking ${workers} workers...`);
    
    // Fork workers
    for (let i = 0; i < workers; i++) {
      cluster.fork();
    }
    
    // Handle worker exit
    cluster.on('exit', (worker, code, signal) => {
      console.log(`⚠️ Worker ${worker.process.pid} died (${signal || code})`);
      
      // Restart worker unless shutting down
      if (!signal) {
        console.log('🔄 Starting replacement worker...');
        cluster.fork();
      }
    });
    
    // Handle worker messages
    cluster.on('message', (worker, message) => {
      console.log(`📨 Message from worker ${worker.process.pid}:`, message);
    });
    
    return false; // Primary doesn't run server code
  }
  
  console.log(`👷 Worker ${process.pid} started`);
  return true; // Worker should run server code
}

/**
 * Check if running in cluster mode
 */
export function isClusterWorker(): boolean {
  return cluster.isWorker;
}

/**
 * Get worker ID (0 for primary/non-cluster)
 */
export function getWorkerId(): number {
  return cluster.worker?.id ?? 0;
}
