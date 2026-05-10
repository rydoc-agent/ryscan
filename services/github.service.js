/**
 * services/github.service.js
 * Wraps all GitHub REST API calls via Octokit.
 * Single responsibility: talk to GitHub, nothing else.
 */

import { Octokit } from '@octokit/rest';
import { config }  from '../config/env.js';
import { createPRFile, isReviewable } from '../models/PRFile.js';

// Singleton Octokit instance
const octokit = new Octokit({ auth: config.GITHUB_TOKEN });

export const githubService = {
  /**
   * Returns all reviewable changed files for a PR.
   * Paginates automatically (up to 300 files).
   *
   * @returns {Promise<PRFile[]>}
   */
  async getPRFiles({ owner, repo, pullNumber }) {
    const rawFiles = await octokit.paginate(
      octokit.pulls.listFiles,
      { owner, repo, pull_number: pullNumber, per_page: 100 },
      res => res.data
    );

    return rawFiles
      .map(createPRFile)
      .filter(isReviewable);
  },

  /**
   * Posts a full GitHub review with inline comments.
   *
   * @param {{ owner, repo, pullNumber, commitId, body, event, comments }} opts
   */
  async postReview({ owner, repo, pullNumber, commitId, body, event, comments }) {
    const reviewComments = comments.map(c => ({
      path: c.path,
      line: c.line,
      side: 'RIGHT',
      body: c.body,
    }));

    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number: pullNumber,
      commit_id:   commitId,
      body,
      event,
      comments:    reviewComments,
    });
  },

  /**
   * Posts a plain issue comment (used as fallback if postReview fails).
   */
  async postIssueComment({ owner, repo, pullNumber, body }) {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body,
    });
  },
};
