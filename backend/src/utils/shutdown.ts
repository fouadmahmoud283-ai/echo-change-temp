import { Server } from 'http';

type CleanupFn = () => Promise<void> | void;

const cleanupHandlers: CleanupFn[] = [];

/**
 * Register a cleanup handler to run on shutdown
 */
export function onShutdown(handler: CleanupFn): void {
  cleanupHandlers.push(handler);
}

/**
 * Setup graceful shutdown handlers
 */
export function setupGracefulShutdown(server: Server): void {
  let isShuttingDown = false;
  
  const shutdown = async (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    
    console.log(`\n🛑 Received ${signal}, starting graceful shutdown...`);
    
    // Stop accepting new connections
    server.close(async () => {
      console.log('✅ HTTP server closed');
      
      // Run cleanup handlers
      for (const handler of cleanupHandlers) {
        try {
          await handler();
        } catch (error) {
          console.error('Cleanup handler error:', error);
        }
      }
      
      console.log('👋 Graceful shutdown complete');
      process.exit(0);
    });
    
    // Force exit after timeout
    setTimeout(() => {
      console.error('⚠️ Forced shutdown after timeout');
      process.exit(1);
    }, 30000); // 30 second timeout
  };
  
  // Handle termination signals
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  // Handle uncaught errors
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    shutdown('uncaughtException');
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  });
}
