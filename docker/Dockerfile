# =======================================================================
# PHASE 6: DEVOPS CONFIGURATION
# File: /docker/Dockerfile
# =======================================================================

FROM node:18-alpine AS builder

WORKDIR /app

# Install package dependencies
COPY package*.json ./
RUN npm ci

# Copy core codebase and build
COPY tsconfig.json ./
COPY vite.config.ts ./
COPY index.html ./
COPY src/ ./src/
COPY server.ts ./

# Run bundle compile
RUN npm run build

# --- PRODUCTION RUNTIME STAGE ---
FROM node:18-alpine AS runner

WORKDIR /app

# Set target NODE_ENV
ENV NODE_ENV=production
ENV PORT=3000

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production

# Copy compiled bundles
COPY --from=builder /app/dist ./dist

# Open communication gateway on port 3000
EXPOSE 3000

# Fire up Express bundle
CMD ["node", "dist/server.cjs"]
