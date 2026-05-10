/**
 * services/review.service.js
 * Orchestrates the end-to-end review pipeline:
 *   1. Fetch PR files from GitHub
 *   2. Get AI review from Claude
 *   3. Validate comments against the actual diff
 *   4. Post the review back to GitHub
 */

import { githubService } from './github.service.js';
import { claudeService }  from './claude.service.js';
import { formatCommentBody, formatSummaryBody } from '../models/Review.js';
import { filterValidComments } from '../utils/diffParser.js';
import { logger } from '../utils/logger.js';

export const reviewService = {
  /**
   * @param {{ owner, repo, pullNumber, title, body, headSha }} params
   */
  async run({ owner, repo, pullNumber, title, body, headSha }) {
    const tag = `[PR #${pullNumber}]`;

    try {
      // 1. Fetch changed files
      logger.info(`${tag} Fetching changed files…`);
      const files = await githubService.getPRFiles({ owner, repo, pullNumber });

      if (files.length === 0) {
        logger.info(`${tag} No reviewable files — skipping`);
        return;
      }
      logger.info(`${tag} ${files.length} file(s) to review`);

      // 2. AI review
      const review = await claudeService.getReview({ title, body, files });
      logger.info(`${tag} Review: ${review.event}, ${review.comments.length} comment(s)`);

      // 3. Validate comments against actual diff lines
      const validComments = filterValidComments(review.comments, files);
      logger.info(`${tag} ${validComments.length} valid inline comment(s) after diff check`);

      // 4. Format for GitHub
      const formattedComments = validComments.map(c => ({
        path: c.path,
        line: c.line,
        body: formatCommentBody(c),
      }));
      const summaryBody = formatSummaryBody(review);

      // 5. Post to GitHub
      try {
        await githubService.postReview({
          owner, repo, pullNumber,
          commitId: headSha,
          body:     summaryBody,
          event:    review.event,
          comments: formattedComments,
        });
      } catch (err) {
        logger.warn(`${tag} postReview failed — falling back to issue comment: ${err.message}`);
        await githubService.postIssueComment({ owner, repo, pullNumber, body: summaryBody });
      }

      logger.info(`${tag} Done ✓`);
    } catch (err) {
      logger.error(`${tag} Review pipeline failed: ${err.message}`);
    }
  },
};
