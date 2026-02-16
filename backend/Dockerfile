# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Generate Prisma client
RUN npx prisma generate

# Copy source
COPY . .

# Build TypeScript
RUN npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl wget

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S expressapp -u 1001

# Create uploads directory
RUN mkdir -p /app/uploads && chown expressapp:nodejs /app/uploads

# Copy built files from builder
COPY --from=builder --chown=expressapp:nodejs /app/dist ./dist
COPY --from=builder --chown=expressapp:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=expressapp:nodejs /app/package.json ./
COPY --from=builder --chown=expressapp:nodejs /app/prisma ./prisma

# Set user
USER expressapp

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Run migrations and start server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
