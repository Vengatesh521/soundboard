import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.routes';
import soundsRoutes from './routes/sounds.routes';
import uploadsRoutes from './routes/uploads.routes';
import checkoutRoutes from './routes/checkout.routes';
import adminRoutes from './routes/admin.routes';
import packsRoutes from './routes/packs.routes';
import categoriesRoutes from './routes/categories.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());

// Global rate limit — protects against abuse across the whole API
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

// Stripe webhook needs the RAW body, so it's mounted before express.json()
app.use('/api/checkout/webhook', checkoutRoutes);

app.use(express.json({ limit: '2mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/sounds', soundsRoutes);
app.use('/api/uploads', uploadsRoutes);
app.use('/api/checkout', checkoutRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/packs', packsRoutes);
app.use('/api/categories', categoriesRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

// Centralized error handler — never leak stack traces to the client
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SoundBoard API running on port ${PORT}`));
