const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const cron = require('node-cron');
const expressLayouts = require('express-ejs-layouts');
const config = require('./src/config/index');
const { initializeDatabase, persistDatabase } = require('./src/config/database');
const { createSessionMiddleware } = require('./src/config/session');
const { populateUser } = require('./src/middleware/auth');
const { globalLimiter } = require('./src/middleware/rateLimit');
const { ensureCsrfToken, csrfProtection } = require('./src/middleware/csrf');
const { errorHandler } = require('./src/utils/errors');
const logger = require('./src/utils/logger');
const routes = require('./src/routes/index');
const { createAdminRouter } = require('./src/admin/index');
const { runAllCleanup } = require('./src/services/cleanup.service');

const app = express();

/**
 * Initialize and start the server.
 */
async function start() {
  try {
    // 1. Initialize database
    await initializeDatabase();

    // 2. Security middleware (early)
    app.use(helmet({
      contentSecurityPolicy: false, // Disabled for Tailwind CDN
      crossOriginEmbedderPolicy: false,
    }));
    app.use(cors({
      origin: config.appUrl,
      credentials: true,
    }));

    // 3. Global rate limiter
    app.use(globalLimiter);

    // 4. Body parsing
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // 5. Static files
    app.use(express.static(path.join(__dirname, 'public')));

    // 6. Session middleware
    app.use(createSessionMiddleware());

    // 6b. Admin dashboard — mounted before CSRF (uses own Basic auth)
    // and before layouts (serves its own JSON responses)
    const adminRouter = createAdminRouter();
    app.use(config.admin.path, adminRouter);

    // 7. Auth middleware (populates req.user)
    app.use(populateUser);

    // 7b. CSRF token initialization & protection (must be after session, before routes)
    // Protects all mutating requests (POST, PUT, DELETE) across all routes
    // Exclude AdminJS routes — AdminJS has its own auth
    app.use((req, res, next) => {
      if (req.path.startsWith(config.admin.path)) return next();
      ensureCsrfToken(req, res, next);
    });
    app.use((req, res, next) => {
      if (req.path.startsWith(config.admin.path)) return next();
      csrfProtection(req, res, next);
    });

    // 8. View engine with layouts
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'src/views'));
    app.set('layout', 'layouts/main');
    app.use(expressLayouts);

    // 9. Trust proxy for rate limiting behind reverse proxy
    app.set('trust proxy', 1);

    // 10. Routes
    app.use('/', routes);

    // 11. 404 handler
    app.use((req, res) => {
      res.status(404).render('pages/error', {
        title: '404 — Страница не найдена',
        message: 'Страница, которую вы ищете, не существует.',
        statusCode: 404,
        user: req.user || null,
        csrfToken: req.session?.csrfToken || '',
      });
    });

    // 12. Global error handler (must be last)
    app.use(errorHandler);

    // 13. Start listening
    app.listen(config.port, () => {
      logger.info(`Server started at ${config.appUrl}`);
      logger.info(`Environment: ${config.nodeEnv}`);
    });

    // Schedule cleanup tasks (runs daily at 3:00 AM)
    cron.schedule('0 3 * * *', () => {
      logger.info('Running scheduled cleanup...');
      runAllCleanup();
    });
    logger.info('Scheduled cleanup: daily at 3:00 AM');

    // Persist database periodically (sql.js keeps everything in memory)
    setInterval(() => {
      try {
        persistDatabase();
      } catch (err) {
        logger.error('Failed to persist database:', err);
      }
    }, 30000); // Every 30 seconds

    // Persist on exit
    process.on('SIGINT', () => {
      logger.info('Shutting down...');
      persistDatabase();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      logger.info('Shutting down...');
      persistDatabase();
      process.exit(0);
    });

  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
