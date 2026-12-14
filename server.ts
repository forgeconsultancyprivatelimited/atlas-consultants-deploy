import dotenv from 'dotenv';
import fs from 'node:fs';
dotenv.config({ override: true });
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { initializeDatabase } from './server/db.js';
import { registerApiRoutes } from './server/routes.js';
import { processInvoiceReminders } from './server/emailService.js';
import { processBookingReminders } from './server/bookingEmails.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  // Initialize SQLite schema & seed exact internal staff accounts + email templates
  initializeDatabase();

  const app = express();
  app.set('trust proxy', 1); // behind Render/Fly/Railway proxy: correct client IP + secure cookies
  app.get('/healthz', (_req, res) => res.status(200).send('ok'));

  // Preserve raw JSON body buffer for Razorpay webhook HMAC-SHA256 verification
  app.use(
    express.json({
      limit: '2mb',
      verify: (req, _res, buf) => {
        (req as any).rawBody = buf;
      },
    })
  );

  // Register all Atlas API routes (Auth, Client Portal, Admin Portal, Razorpay, Webhooks, Email)
  registerApiRoutes(app);

  // Frontend serving: Vite middleware in development, static dist in production
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !isHmrDisabled,
        ws: isHmrDisabled ? (false as const) : undefined,
        watch: isHmrDisabled ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');

    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response, next) => {
        if (req.path.startsWith('/api/')) {
          return next();
        }
        if (fs.existsSync(indexHtmlPath)) {
          res.sendFile(indexHtmlPath);
        } else {
          res.status(404).send('Build output not found. Run npm run build first.');
        }
      });
    }
  }

  // Periodic automated invoice reminder processor (every 6 hours)
  const baseUrl =
    process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')
      ? process.env.APP_URL.replace(/\/$/, '')
      : `http://localhost:${PORT}`;
  setInterval(() => {
    processBookingReminders().catch((err) => console.warn('[Booking reminders]:', err));
  }, 5 * 60 * 1000);
  setInterval(() => {
    processInvoiceReminders(baseUrl).catch((err) => console.warn('[Reminder scheduler]:', err));
  }, 6 * 60 * 60 * 1000);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atlas Consultants server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Atlas Consultants server:', err);
  process.exit(1);
});
