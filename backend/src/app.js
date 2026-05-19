import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { adminRouter } from './routes/admin.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { checkInRouter } from './routes/checkin.routes.js';
import { goalRouter } from './routes/goal.routes.js';
import { reportRouter } from './routes/report.routes.js';

export const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'in-house-goal-setting-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/goals', goalRouter);
app.use('/api/check-ins', checkInRouter);
app.use('/api/admin', adminRouter);
app.use('/api/reports', reportRouter);

app.use(errorHandler);

