/**
 * config/env.js
 * Single source of truth for all environment variables.
 * Validates required vars at startup so the server fails fast
 * instead of crashing mid-request.
 */

const required = ['ANTHROPIC_API_KEY', 'GITHUB_TOKEN', 'WEBHOOK_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Missing required env var: ${key}`);
    process.exit(1);
  }
}

export const config = {
  PORT:              process.env.PORT              || '3000',
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  GITHUB_TOKEN:      process.env.GITHUB_TOKEN,
  WEBHOOK_SECRET:    process.env.WEBHOOK_SECRET,

  // Review behaviour
  MAX_DIFF_CHARS:    parseInt(process.env.MAX_DIFF_CHARS  || '60000', 10),
  MAX_COMMENTS:      parseInt(process.env.MAX_COMMENTS    || '15',    10),
  CLAUDE_MODEL:      process.env.CLAUDE_MODEL             || 'claude-sonnet-4-20250514',
};
