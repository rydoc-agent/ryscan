/**
 * models/Review.js
 * Defines the shape of a Review and provides a factory + formatter.
 * No database — just a plain data model to keep business logic out of services.
 */

export const VALID_EVENTS    = ['APPROVE', 'REQUEST_CHANGES', 'COMMENT'];
export const VALID_SEVERITIES = ['critical', 'warning', 'suggestion'];
export const VALID_CATEGORIES = ['bug', 'security', 'performance', 'style', 'readability'];

export const SEVERITY_BADGE = {
  critical:   '🔴 **Critical**',
  warning:    '🟡 **Warning**',
  suggestion: '🔵 **Suggestion**',
};

export const CATEGORY_LABEL = {
  bug:         '🐛 Bug',
  security:    '🔒 Security',
  performance: '⚡ Performance',
  style:       '🎨 Style',
  readability: '📖 Readability',
};

/**
 * Creates a validated Review object from raw Claude output.
 * Applies defaults so downstream code never has to guard against missing fields.
 *
 * @param {object} raw - parsed JSON from Claude
 * @returns {Review}
 */
export function createReview(raw) {
  return {
    event:    VALID_EVENTS.includes(raw.event) ? raw.event : 'COMMENT',
    summary:  typeof raw.summary === 'string' && raw.summary.trim()
                ? raw.summary.trim()
                : 'Review complete.',
    comments: Array.isArray(raw.comments) ? raw.comments.map(createComment) : [],
  };
}

/**
 * Creates a single validated Comment.
 */
function createComment(raw) {
  return {
    path:     raw.path     ?? '',
    line:     Number(raw.line) || 1,
    severity: VALID_SEVERITIES.includes(raw.severity) ? raw.severity : 'suggestion',
    category: VALID_CATEGORIES.includes(raw.category) ? raw.category : 'style',
    body:     raw.body     ?? '',
  };
}

/**
 * Formats a comment's body with severity + category badges.
 */
export function formatCommentBody(comment) {
  const badge    = SEVERITY_BADGE[comment.severity] ?? '💬 **Note**';
  const category = CATEGORY_LABEL[comment.category] ?? comment.category;
  return `${badge} · ${category}\n\n${comment.body}`;
}

/**
 * Formats the overall review summary block posted as the GitHub review body.
 */
export function formatSummaryBody(review) {
  const counts = { critical: 0, warning: 0, suggestion: 0 };
  for (const c of review.comments) {
    counts[c.severity] = (counts[c.severity] ?? 0) + 1;
  }

  const stats = [
    counts.critical   ? `🔴 ${counts.critical} critical`        : null,
    counts.warning    ? `🟡 ${counts.warning} warning(s)`       : null,
    counts.suggestion ? `🔵 ${counts.suggestion} suggestion(s)` : null,
  ].filter(Boolean).join(' · ');

  const statsLine = stats ? `\n\n---\n${stats}` : '';

  return `## 🤖 AI Code Review\n\n${review.summary}${statsLine}\n\n*Powered by Claude — review all suggestions carefully before merging.*`;
}
