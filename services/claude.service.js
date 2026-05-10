/**
 * services/claude.service.js
 * Wraps the Anthropic SDK.
 * Single responsibility: send a prompt, get a Review back.
 */

import Anthropic from '@anthropic-ai/sdk';
import { config }              from '../config/env.js';
import { REVIEW_SYSTEM_PROMPT } from '../config/prompts.js';
import { createReview }        from '../models/Review.js';
import { buildDiffPrompt }     from '../utils/promptBuilder.js';
import { logger }              from '../utils/logger.js';

const client = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY });

export const claudeService = {
  /**
   * Calls Claude with the PR diff and returns a validated Review object.
   *
   * @param {{ title, body, files }} params
   * @returns {Promise<Review>}
   */
  async getReview({ title, body, files }) {
    const userMessage = buildDiffPrompt({ title, body, files });
    logger.info(`Sending ${userMessage.length} chars to Claude (${files.length} file(s))`);

    const response = await client.messages.create({
      model:      config.CLAUDE_MODEL,
      max_tokens: 4096,
      system:     REVIEW_SYSTEM_PROMPT,
      messages:   [{ role: 'user', content: userMessage }],
    });

    const raw = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    // Strip accidental markdown code fences
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      logger.error('Claude returned invalid JSON:\n' + raw);
      throw new Error('Claude returned invalid JSON');
    }

    return createReview(parsed);
  },
};
