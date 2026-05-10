/**
 * utils/promptBuilder.js
 * Builds the user-facing prompt sent to Claude from PR metadata + file diffs.
 * Handles truncation so large PRs don't exceed the context window.
 */

import { config } from '../config/env.js';

/**
 * Assembles the full user message for the Claude code review prompt.
 *
 * @param {{ title, body, files }} params
 * @returns {string}
 */
export function buildDiffPrompt({ title, body, files }) {
  let diffBlock = '';
  let totalChars = 0;
  let skippedCount = 0;

  for (const file of files) {
    const chunk = buildFileChunk(file);

    if (totalChars + chunk.length > config.MAX_DIFF_CHARS) {
      skippedCount++;
      continue;
    }

    diffBlock   += chunk;
    totalChars  += chunk.length;
  }

  const skipWarning = skippedCount > 0
    ? `\n> ⚠️ ${skippedCount} file(s) omitted — diff too large.\n`
    : '';

  return [
    `PR title: ${title}`,
    `PR description: ${body || '(none)'}`,
    `Files changed: ${files.length}`,
    skipWarning,
    diffBlock,
  ].join('\n');
}

/**
 * Formats a single PRFile into a labelled diff block.
 *
 * @param {{ filename, status, additions, deletions, patch }} file
 * @returns {string}
 */
function buildFileChunk(file) {
  return [
    `\n### ${file.filename} (${file.status}, +${file.additions} -${file.deletions})`,
    '```diff',
    file.patch,
    '```\n',
  ].join('\n');
}
