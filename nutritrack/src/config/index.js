const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || 'http://localhost:3000',

  session: {
    secret: process.env.SESSION_SECRET || 'dev-secret-key-change-in-production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },

  yandex: {
    clientId: process.env.YANDEX_CLIENT_ID,
    clientSecret: process.env.YANDEX_CLIENT_SECRET,
    redirectUri: `${process.env.APP_URL || 'http://localhost:3000'}/auth/yandex/callback`,
    authUrl: 'https://oauth.yandex.ru/authorize',
    tokenUrl: 'https://oauth.yandex.ru/token',
    userInfoUrl: 'https://login.yandex.ru/info',
    scope: 'login:email login:info',
  },

  openrouter: {
    apiKey: process.env.OPENROUTER_API_KEY,
    model: process.env.OPENROUTER_MODEL,
    endpoint: 'https://routerai.ru/api/v1/chat/completions',
    maxTokens: 512,
    temperature: 0.1,
    timeout: 30000,
  },

  database: {
    path: process.env.DATABASE_PATH || './data/nutritrack.db',
  },

  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },

  rateLimit: {
    windowMs: 60 * 1000, // 1 minute (for development)
    maxRequests: 200, // 200 requests per minute
    analyzeMaxRequests: 10, // 10 AI analyzes per minute
  },

  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@nutritrack.app',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    path: '/admin',
  },

  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
};

module.exports = config;
