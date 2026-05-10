/**
 * models/PRFile.js
 * Represents a single changed file in a pull request.
 */

/**
 * @typedef {object} PRFile
 * @property {string} filename
 * @property {'added'|'modified'|'renamed'} status
 * @property {string} patch   - raw unified diff patch
 * @property {number} additions
 * @property {number} deletions
 */

/**
 * Creates a PRFile from a raw GitHub API file object.
 */
export function createPRFile(raw) {
  return {
    filename:  raw.filename,
    status:    raw.status,
    patch:     raw.patch ?? '',
    additions: raw.additions ?? 0,
    deletions: raw.deletions ?? 0,
  };
}

/**
 * Returns true if the file should be included in the review.
 * Skips deleted files and files with no diff patch (e.g. pure renames).
 */
export function isReviewable(file) {
  return file.status !== 'removed' && file.patch.length > 0;
}
