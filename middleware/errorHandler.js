/**
 * middleware/errorHandler.js
 * Catches any unhandled errors and returns a clean JSON response.
 * Must be the last middleware registered in app.js.
 */

import { logger } from '../utils/logger.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ error: 'Internal server error' });
}
