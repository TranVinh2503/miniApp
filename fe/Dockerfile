# Multi-stage build for Vite React app
# 1) Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (leverage Docker layer cache)
COPY package*.json ./
# In case peer deps conflicts (React 19 etc.), allow legacy peer deps
RUN npm install --legacy-peer-deps

# Copy rest of source
COPY . .

# Build static assets to dist/
RUN npm run build

# 2) Runtime stage (serve static via Nginx)
FROM nginx:alpine

# Copy custom nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Healthcheck (optional)
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
