import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { getPaginationParams, createPaginatedResult } from '../lib/db-utils.js';

/**
 * Generate REST API routes for a Prisma model
 * Similar to Supabase PostgREST but with Express
 */
export function createModelRouter(
  modelName: string,
  options: {
    /** Fields that can be filtered */
    filterableFields?: string[];
    /** Fields that can be sorted */
    sortableFields?: string[];
    /** Custom middleware for routes */
    middleware?: {
      all?: any[];
      get?: any[];
      post?: any[];
      put?: any[];
      delete?: any[];
    };
    /** Disable specific operations */
    disable?: ('list' | 'get' | 'create' | 'update' | 'delete')[];
  } = {}
) {
  const router = Router();
  const model = (prisma as any)[modelName];
  
  if (!model) {
    throw new Error(`Model "${modelName}" not found in Prisma client`);
  }
  
  const disabled = new Set(options.disable || []);
  const filterableFields = new Set(options.filterableFields || []);
  const sortableFields = new Set(options.sortableFields || []);
  
  // Apply global middleware
  if (options.middleware?.all) {
    router.use(...options.middleware.all);
  }
  
  // Parse query filters
  const parseFilters = (query: any) => {
    const where: any = {};
    
    for (const [key, value] of Object.entries(query)) {
      if (key.startsWith('_')) continue; // Skip special params
      if (!filterableFields.has(key) && filterableFields.size > 0) continue;
      
      // Handle operators: field.eq, field.gt, field.contains, etc.
      const [field, op] = key.split('.');
      
      if (op) {
        switch (op) {
          case 'eq': where[field] = value; break;
          case 'neq': where[field] = { not: value }; break;
          case 'gt': where[field] = { gt: value }; break;
          case 'gte': where[field] = { gte: value }; break;
          case 'lt': where[field] = { lt: value }; break;
          case 'lte': where[field] = { lte: value }; break;
          case 'contains': where[field] = { contains: value, mode: 'insensitive' }; break;
          case 'startsWith': where[field] = { startsWith: value, mode: 'insensitive' }; break;
          case 'endsWith': where[field] = { endsWith: value, mode: 'insensitive' }; break;
          case 'in': where[field] = { in: String(value).split(',') }; break;
          case 'isNull': where[field] = value === 'true' ? null : { not: null }; break;
        }
      } else {
        where[field] = value;
      }
    }
    
    return where;
  };
  
  // Parse sorting
  const parseSorting = (query: any) => {
    const sort = query._sort || query.sort;
    const order = query._order?.toLowerCase() === 'desc' ? 'desc' : 'asc';
    
    if (sort && (sortableFields.has(sort) || sortableFields.size === 0)) {
      return { [sort]: order };
    }
    
    return { createdAt: 'desc' };
  };
  
  // LIST - GET /
  if (!disabled.has('list')) {
    const listMiddleware = options.middleware?.get || [];
    router.get('/', ...listMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        const where = parseFilters(req.query);
        const orderBy = parseSorting(req.query);
        const { skip, take, page, pageSize } = getPaginationParams({
          page: parseInt(req.query._page as string) || 1,
          pageSize: parseInt(req.query._limit as string) || 20,
        });
        
        const [data, total] = await Promise.all([
          model.findMany({ where, orderBy, skip, take }),
          model.count({ where }),
        ]);
        
        const result = createPaginatedResult(data, total, page, pageSize);
        
        // Set pagination headers (like Supabase)
        res.setHeader('X-Total-Count', total);
        res.setHeader('X-Page', page);
        res.setHeader('X-Page-Size', pageSize);
        
        res.json(result);
      } catch (error) {
        next(error);
      }
    });
  }
  
  // GET by ID - GET /:id
  if (!disabled.has('get')) {
    const getMiddleware = options.middleware?.get || [];
    router.get('/:id', ...getMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await model.findUnique({ where: { id: req.params.id } });
        
        if (!item) {
          return res.status(404).json({ error: 'Not found' });
        }
        
        res.json(item);
      } catch (error) {
        next(error);
      }
    });
  }
  
  // CREATE - POST /
  if (!disabled.has('create')) {
    const postMiddleware = options.middleware?.post || [];
    router.post('/', ...postMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await model.create({ data: req.body });
        res.status(201).json(item);
      } catch (error) {
        next(error);
      }
    });
  }
  
  // UPDATE - PUT /:id
  if (!disabled.has('update')) {
    const putMiddleware = options.middleware?.put || [];
    router.put('/:id', ...putMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await model.update({
          where: { id: req.params.id },
          data: req.body,
        });
        res.json(item);
      } catch (error: any) {
        if (error.code === 'P2025') {
          return res.status(404).json({ error: 'Not found' });
        }
        next(error);
      }
    });
    
    // PATCH also supported
    router.patch('/:id', ...putMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        const item = await model.update({
          where: { id: req.params.id },
          data: req.body,
        });
        res.json(item);
      } catch (error: any) {
        if (error.code === 'P2025') {
          return res.status(404).json({ error: 'Not found' });
        }
        next(error);
      }
    });
  }
  
  // DELETE - DELETE /:id
  if (!disabled.has('delete')) {
    const deleteMiddleware = options.middleware?.delete || [];
    router.delete('/:id', ...deleteMiddleware, async (req: Request, res: Response, next: NextFunction) => {
      try {
        await model.delete({ where: { id: req.params.id } });
        res.status(204).send();
      } catch (error: any) {
        if (error.code === 'P2025') {
          return res.status(404).json({ error: 'Not found' });
        }
        next(error);
      }
    });
  }
  
  return router;
}
