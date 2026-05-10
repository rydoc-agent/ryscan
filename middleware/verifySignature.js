/**
 * middleware/verifySignature.js
 * Validates the GitHub webhook HMAC-SHA256 signature.
 * Rejects any request that doesn't come from GitHub.
 */

import crypto from 'crypto';
import { config } from '../config/env.js';

export function verifyGithubSignature(req, res, next) {
  const sig = req.headers['x-hub-signature-256'];

  if (!sig) {
    return res.status(401).json({ error: 'Missing signature header' });
  }

  const expected = 'sha256=' + crypto
    .createHmac('sha256', config.WEBHOOK_SECRET)
    .update(req.rawBody)
    .digest('hex');

  // timingSafeEqual prevents timing attacks
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  next();
}
