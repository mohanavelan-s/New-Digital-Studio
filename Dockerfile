# ==============================================================================
# New Digital Studio — Multi-Stage Production Dockerfile
# ==============================================================================

# Stage 1: Build & Bundle
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache openssl libc6-compat

# Install package dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy Prisma schema and generate type-safe client
COPY prisma ./prisma
RUN npx prisma generate

# Copy project source and configuration
COPY tsconfig.json vite.config.ts index.html ./
COPY server.ts ./
COPY src ./src
COPY modules ./modules

# Build production assets (Vite React SPA + esbuild Node server bundle)
RUN npm run build

# Stage 2: Production Runtime
FROM node:22-alpine AS runner

WORKDIR /app

# Install runtime utilities for Prisma and healthcheck
RUN apk add --no-cache openssl wget ca-certificates

ENV NODE_ENV=production
ENV PORT=3000

# Install production dependencies only
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy pre-generated Prisma client and engines from builder
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copy built artifacts and database schema
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Copy AWS RDS CA certificate bundle for secure TLS verification
COPY certs ./certs

# Set permissions for unprivileged node user
RUN chown -R node:node /app

USER node

EXPOSE 3000

# Docker Healthcheck targeting the application health probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start production server
CMD ["node", "dist/server.cjs"]
