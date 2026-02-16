import { Router, Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// Map of RPC function names to their implementations
// Add your custom RPC functions here
const rpcFunctions: Record<string, (params: any, userId?: string) => Promise<any>> = {
  // Example: is_system_admin checks if a user has system admin role
  is_system_admin: async (params, userId) => {
    if (!userId) return false;
    
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { role: true },
      });
      
      return user?.role?.name === 'System Admin' || user?.role?.name === 'system_admin';
    } catch {
      return false;
    }
  },
  
  // Add more RPC functions as needed
};

// POST /rpc/:functionName - Call RPC function
router.post('/:functionName', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { functionName } = req.params;
    const func = rpcFunctions[functionName];
    
    if (!func) {
      return res.status(404).json({ 
        error: 'Not Found', 
        message: `RPC function "${functionName}" not found. To add this function, edit src/routes/rpc.ts`
      });
    }
    
    // Get user ID from auth if available
    const userId = (req as any).user?.id;
    
    const result = await func(req.body, userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /rpc/:functionName - Also support GET
router.get('/:functionName', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { functionName } = req.params;
    const func = rpcFunctions[functionName];
    
    if (!func) {
      return res.status(404).json({ 
        error: 'Not Found', 
        message: `RPC function "${functionName}" not found`
      });
    }
    
    const userId = (req as any).user?.id;
    const result = await func(req.query, userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
