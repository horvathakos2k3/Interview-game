# syntax=docker/dockerfile:1

# ---- deps stage: install ONLY production dependencies -------------------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# npm ci = reproducible install from the lockfile; --omit=dev keeps the
# image small (no nodemon etc.)
RUN npm ci --omit=dev

# ---- runtime stage -----------------------------------------------------
FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Run as a non-root user (security best practice).
RUN addgroup -S app && adduser -S app -G app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

USER app
EXPOSE 5000

# Container-level health check hitting the app's own /api/health endpoint.
# Node 20 has a global fetch(), so no extra dependency is needed.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||5000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.js"]