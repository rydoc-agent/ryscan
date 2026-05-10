/**
 * utils/logger.js
 * Lightweight structured logger.
 * Swap this out for Winston or Pino in production if you need log levels,
 * file transports, or JSON output.
 */

const timestamp = () => new Date().toISOString();

export const logger = {
  info:  (msg) => console.log (`[${timestamp()}] INFO  ${msg}`),
  warn:  (msg) => console.warn(`[${timestamp()}] WARN  ${msg}`),
  error: (msg) => console.error(`[${timestamp()}] ERROR ${msg}`),
};
