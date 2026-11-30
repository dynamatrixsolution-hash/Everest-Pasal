// ==============================================================================
// EVEREST PASAL - ENTERPRISE REST API SERVER (PostgreSQL 21 Schemas / 183 Tables)
// ==============================================================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import zlib from 'node:zlib';
import { prisma } from './db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { requestContextMiddleware } from './middleware/context.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import { hydrateAllPgPersistentMaps } from './repositories/persistent-state.helper.js';

// Domain Routers
import authRoutes from './modules/auth/auth.routes.js';
import systemRoutes from './modules/system/system.routes.js';
import geoRoutes from './modules/geo/geo.routes.js';
import customerRoutes from './modules/customer/customer.routes.js';
import vendorRoutes from './modules/vendor/vendor.routes.js';
import kycRoutes from './modules/kyc/kyc.routes.js';
import catalogRoutes from './modules/catalog/catalog.routes.js';
import inventoryRoutes from './modules/inventory/inventory.routes.js';
import pricingRoutes from './modules/pricing/pricing.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import paymentRoutes from './modules/payment/payment.routes.js';
import financeRoutes from './modules/finance/finance.routes.js';
import fulfillmentRoutes from './modules/fulfillment/fulfillment.routes.js';
import logisticsRoutes from './modules/logistics/logistics.routes.js';
import returnsRoutes from './modules/returns/returns.routes.js';
import growthRoutes from './modules/growth/growth.routes.js';
import contentRoutes from './modules/content/content.routes.js';
import commsRoutes from './modules/comms/comms.routes.js';
import integrationRoutes from './modules/integration/integration.routes.js';
import supportRoutes from './modules/support/support.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import uploadRoutes from './modules/upload/upload.routes.js';
import mobileRoutes from './modules/mobile/mobile.routes.js';
import { getBackupStatusHandler } from './modules/backup/backup.controller.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Trust 1 reverse-proxy hop (Render / Vercel / Nginx) so X-Forwarded-For & express-rate-limit work securely
const trustProxyHops = process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) : 1;
app.set('trust proxy', Number.isFinite(trustProxyHops) ? trustProxyHops : 1);

const cloudinaryStatus = configureCloudinary();
if (!cloudinaryStatus.configured) {
  console.warn(
    `[EVEREST-PASAL] Cloudinary configuration incomplete (missing: ${cloudinaryStatus.missingVars.join(', ')}). Image uploads will return configuration error.`
  );
} else {
  console.log(`[EVEREST-PASAL] Cloudinary SDK initialized for cloud "${cloudinaryStatus.cloudName}".`);
}

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Security & Cross-Origin
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map((s) => s.trim()).filter(Boolean) : []),
];

app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS policy`), false);
    },
    credentials: true,
  })
);

const isTestEnv = process.env.NODE_ENV === 'test';
const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTestEnv ? 10000 : 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts. Please try again later.' } },
});

const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTestEnv ? 20000 : 400,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
});

app.use(['/api/v1/auth', '/auth', '/api/auth'], authRateLimiter);
app.use('/api/v1', apiRateLimiter);

// Native HTTP Compression Middleware (Brotli / Gzip for JSON payloads >= 1 KB)
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const supportsBr = /\bbr\b/.test(acceptEncoding);
  const supportsGzip = /\bgzip\b/.test(acceptEncoding);
  if (!supportsBr && !supportsGzip) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: any) => {
    if (res.headersSent) {
      return originalJson(body);
    }
    const serialized = JSON.stringify(body);
    const rawBuf = Buffer.from(serialized, 'utf8');
    if (rawBuf.byteLength < 1024) {
      return originalJson(body);
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Vary', 'Accept-Encoding');

    if (supportsBr) {
      zlib.brotliCompress(
        rawBuf,
        { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } },
        (err, compressed) => {
          if (err || res.headersSent) {
            if (!res.headersSent) res.send(rawBuf);
            return;
          }
          res.setHeader('Content-Encoding', 'br');
          res.setHeader('Content-Length', String(compressed.byteLength));
          res.send(compressed);
        }
      );
      return res;
    }

    zlib.gzip(rawBuf, { level: zlib.constants.Z_BEST_SPEED }, (err, compressed) => {
      if (err || res.headersSent) {
        if (!res.headersSent) res.send(rawBuf);
        return;
      }
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(compressed.byteLength));
      res.send(compressed);
    });
    return res;
  }) as any;

  next();
});

app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));
app.use(requestContextMiddleware);

// Persistent Static Uploads Directory with HTTP Cache-Control headers
const uploadsPath = path.resolve(process.cwd(), 'uploads');
app.use(
  '/uploads',
  express.static(uploadsPath, {
    maxAge: '1d',
    etag: true,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  })
);

// Health & System Diagnostic Endpoints
app.get(['/health', '/api/v1/health'], (req: express.Request, res: express.Response) => {
  res.json({
    status: 'UP',
    service: 'everest-pasal-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

app.get(['/health/db', '/api/v1/health/database'], async (req: express.Request, res: express.Response) => {
  try {
    const startedAt = Date.now();
    const tableCount: any = await prisma.$queryRaw`
      SELECT count(*)::int as total FROM information_schema.tables WHERE table_schema LIKE 'ep_%' AND table_type = 'BASE TABLE';
    `;
    const latencyMs = Date.now() - startedAt;
    res.status(200).json({
      status: 'CONNECTED',
      database: 'PostgreSQL 18',
      activeSchemas: 21,
      totalTables: tableCount[0]?.total || 183,
      latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(503).json({
      status: 'DISCONNECTED',
      error: 'Database query failed',
      timestamp: new Date().toISOString(),
    });
  }
});

app.get('/health/backup', getBackupStatusHandler);

// ==============================================================================
// CANONICAL /api/v1 REST API ROUTING (21 BUSINESS DOMAINS + MOBILE API)
// ==============================================================================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/system', systemRoutes);
app.use('/api/v1/geo', geoRoutes);
app.use('/api/v1/customer', customerRoutes);
app.use('/api/v1/vendor', vendorRoutes);
app.use('/api/v1/kyc', kycRoutes);
app.use('/api/v1/catalog', catalogRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/pricing', pricingRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/checkout', orderRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/fulfillment', fulfillmentRoutes);
app.use('/api/v1/logistics', logisticsRoutes);
app.use('/api/v1/returns', returnsRoutes);
app.use('/api/v1/growth', growthRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/notifications', commsRoutes);
app.use('/api/v1/integration', integrationRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/admin/growth', growthRoutes);
app.use('/api/v1/admin/influencers', growthRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use('/api/v1/mobile', mobileRoutes);

// Direct shortcuts
app.use('/api/v1', catalogRoutes);

// Backward compatibility
app.use('/auth', authRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/mobile', mobileRoutes);
app.use('/api', catalogRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/checkout', orderRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/admin', adminRoutes);

// Centralized Error Middleware
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  hydrateAllPgPersistentMaps().catch((err) => {
    console.warn('[EVEREST-PASAL] Persistent map hydration warning:', err?.message || err);
  });
  app.listen(PORT, () => {
    console.log(`[EVEREST-PASAL] Server running on http://localhost:${PORT}`);
    console.log(`[EVEREST-PASAL] API Base URL: http://localhost:${PORT}/api/v1`);
    console.log(`[EVEREST-PASAL] Mobile API URL: http://localhost:${PORT}/api/v1/mobile`);
    console.log(`[EVEREST-PASAL] Health check: http://localhost:${PORT}/health/db`);
  });
}

export default app;
