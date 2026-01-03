# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
WORKDIR /app

# Avoid downloading Chromium for puppeteer in production image
ENV PUPPETEER_SKIP_DOWNLOAD=1

FROM base AS deps
COPY package.json package-lock.json* .npmrc* ./
# Install all deps in a dedicated layer (no dev deps needed for runtime)
RUN npm ci --no-audit --no-fund --omit=dev || npm i --only=production --no-audit --no-fund

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules

# Copy only necessary runtime files
COPY server.js ./
COPY routes ./routes
COPY controllers ./controllers
COPY models ./models
COPY utils ./utils
COPY config ./config
COPY database ./database

EXPOSE 5000
CMD ["node", "server.js"]
