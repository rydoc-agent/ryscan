/**
 * utils/diffParser.js
 * Parses unified diff patches to extract valid new-file line numbers.
 * Used to validate Claude's comment positions before posting to GitHub.
 */

import { logger } from './logger.js';

/**
 * Parses a single file's patch and returns a Set of valid new-file line numbers.
 * Only addition lines (+) and context lines count; deleted lines (-) do not.
 *
 * @param {string} patch - raw unified diff patch string
 * @returns {Set<number>}
 */
export function extractValidLines(patch) {
  const validLines = new Set();
  let currentLine = 0;

  for (const line of patch.split('\n')) {
    // Hunk header e.g.: @@ -10,7 +12,9 @@
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      currentLine = parseInt(hunk[1], 10) - 1;
      continue;
    }

    if (line.startsWith('-')) continue;  // deleted — not a valid target

    currentLine++;
    validLines.add(currentLine);
  }

  return validLines;
}

/**
 * Filters an array of comments to only those whose path + line exist in the diff.
 *
 * @param {Array<{path, line}>} comments
 * @param {Array<{filename, patch}>} files
 * @returns {Array}
 */
export function filterValidComments(comments, files) {
  // Build a map of filename → valid lines
  const lineMap = new Map(
    files.map(f => [f.filename, extractValidLines(f.patch)])
  );

  return comments.filter(c => {
    const validLines = lineMap.get(c.path);
    if (!validLines) {
      logger.warn(`  Skipping comment on unknown file: ${c.path}`);
      return false;
    }
    if (!validLines.has(c.line)) {
      logger.warn(`  Skipping comment at ${c.path}:${c.line} (line not in diff)`);
      return false;
    }
    return true;
  });
}
