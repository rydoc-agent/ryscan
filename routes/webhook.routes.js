/**
 * routes/webhook.routes.js
 * Mounts webhook endpoints and applies route-level middleware.
 */

import { Router } from 'express';
import { verifyGithubSignature } from '../middleware/verifySignature.js';
import { handlePullRequest } from '../controllers/webhook.controller.js';

const router = Router();

// All webhook routes require a valid GitHub signature
router.use(verifyGithubSignature);

router.post('/', handlePullRequest);

export default router;
