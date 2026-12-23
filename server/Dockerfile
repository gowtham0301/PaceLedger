
# Use lightweight Node.js image
FROM node:22-alpine

# Upgrade Alpine packages to patched versions
RUN apk upgrade --no-cache

# Set working directory
WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Update npm to the latest compatible major version
RUN npm install --global npm@11

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev \
    && rm -rf /usr/local/lib/node_modules/npm \
              /usr/local/bin/npm \
              /usr/local/bin/npx

# Copy application source with correct ownership
COPY --chown=node:node . .

# Run application as non-root user
USER node

# Backend port
EXPOSE 5001

# Docker health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5001/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start Express server
CMD ["node", "server.js"]

