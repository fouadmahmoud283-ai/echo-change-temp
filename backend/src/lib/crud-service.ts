import prisma from '../lib/prisma.js';
import { getPaginationParams, createPaginatedResult, type PaginationOptions } from '../lib/db-utils.js';

/**
 * Generic CRUD service factory
 * Use this as a base for your model services
 */
export function createCrudService<T, CreateInput, UpdateInput>(
  modelName: string,
  options: {
    defaultInclude?: object;
    defaultOrderBy?: object;
  } = {}
) {
  const model = (prisma as any)[modelName];
  
  if (!model) {
    throw new Error(`Model "${modelName}" not found in Prisma client`);
  }
  
  return {
    async findMany(
      where: object = {},
      pagination?: PaginationOptions
    ) {
      if (pagination) {
        const { skip, take, page, pageSize } = getPaginationParams(pagination);
        
        const [data, total] = await Promise.all([
          model.findMany({
            where,
            skip,
            take,
            include: options.defaultInclude,
            orderBy: options.defaultOrderBy,
          }),
          model.count({ where }),
        ]);
        
        return createPaginatedResult(data, total, page, pageSize);
      }
      
      return model.findMany({
        where,
        include: options.defaultInclude,
        orderBy: options.defaultOrderBy,
      });
    },
    
    async findById(id: string) {
      return model.findUnique({
        where: { id },
        include: options.defaultInclude,
      });
    },
    
    async findOne(where: object) {
      return model.findFirst({
        where,
        include: options.defaultInclude,
      });
    },
    
    async create(data: CreateInput) {
      return model.create({
        data,
        include: options.defaultInclude,
      });
    },
    
    async update(id: string, data: UpdateInput) {
      return model.update({
        where: { id },
        data,
        include: options.defaultInclude,
      });
    },
    
    async delete(id: string) {
      return model.delete({
        where: { id },
      });
    },
    
    async count(where: object = {}) {
      return model.count({ where });
    },
  };
}
