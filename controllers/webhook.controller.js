/**
 * controllers/webhook.controller.js
 * HTTP layer only — parses the request, responds immediately,
 * then hands off to the review service asynchronously.
 */

import { reviewService } from '../services/review.service.js';

const HANDLED_ACTIONS = new Set(['opened', 'synchronize', 'reopened']);

/**
 * POST /webhook
 */
export async function handlePullRequest(req, res) {
  const event = req.headers['x-github-event'];

  if (event !== 'pull_request') {
    return res.status(200).json({ message: `Ignored event: ${event}` });
  }

  const { action, pull_request: pr, repository: repo } = req.body;

  if (!HANDLED_ACTIONS.has(action)) {
    return res.status(200).json({ message: `Ignored action: ${action}` });
  }

  // Respond immediately — GitHub times out webhooks after 10 s
  res.status(202).json({ message: 'Review queued' });

  // Kick off async review (errors are caught inside the service)
  reviewService.run({
    owner:      repo.owner.login,
    repo:       repo.name,
    pullNumber: pr.number,
    title:      pr.title,
    body:       pr.body || '',
    headSha:    pr.head.sha,
  });
}
