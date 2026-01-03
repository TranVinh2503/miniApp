import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 3000),
  aiPhotoEditorUrl: process.env.AIPHOTOEDITOR_URL ?? 'http://localhost:3001',
  assetsJobUrl: process.env.ASSETSJOB_URL ?? 'http://localhost:5000',
  conversationUrl: process.env.CONVERSATION_URL ?? 'http://localhost:8000',
  jwksUri: process.env.JWKS_URI || '',
  jwtIssuer: process.env.JWT_ISSUER || '',
  jwtAudience: process.env.JWT_AUDIENCE || '',
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map(s => s.trim()),
  sharedSecret: process.env.GATEWAY_SHARED_SECRET || '',
  adminUser: process.env.GATEWAY_ADMIN_USER || 'admin',
  adminPass: process.env.GATEWAY_ADMIN_PASS || 'Admin@2025',
  tokenTtlSeconds: Number(process.env.GATEWAY_TOKEN_TTL || 3600)
};
