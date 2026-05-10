import express from 'express';
import webhookRoutes from './routes/webhook.routes.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Parse raw body for signature verification (must come before json parser)
app.use(express.json({
  verify: (req, _res, buf) => { req.rawBody = buf; }
}));

app.use(requestLogger);

// Routes
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use('/webhook', webhookRoutes);

// Global error handler (must be last)
app.use(errorHandler);

export default app;
