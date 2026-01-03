# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
WORKDIR /app

# Install OS deps for Prisma engine compatibility
RUN apk add --no-cache openssl

FROM base AS deps
COPY package.json package-lock.json* .npmrc* ./
RUN npm ci --no-audit --no-fund

FROM deps AS build
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate && npm run build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app
# Copy node_modules after prisma generate has been executed in build stage
COPY --from=build /app/node_modules ./node_modules
# Copy dist and prisma schema (for runtime validation) and package info
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY package.json ./

EXPOSE 3001
# Env variables expected at runtime: PORT, DATABASE_URL, GEMINI_API_KEY
CMD ["node", "dist/cmd/http.js"]
