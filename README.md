# PR Review Bot v2

AI-powered GitHub PR code reviewer using Claude. Opens a pull request → bot automatically reviews it and posts inline comments directly on GitHub.

---

## Folder structure

```
pr-review-bot/
├── src/
│   ├── server.js                  # Process entry point — starts Express
│   ├── app.js                     # Express app setup (middleware, routes)
│   │
│   ├── config/
│   │   ├── env.js                 # Env var validation & typed config object
│   │   └── prompts.js             # Claude system prompt templates
│   │
│   ├── routes/
│   │   └── webhook.routes.js      # Route definitions for /webhook
│   │
│   ├── controllers/
│   │   └── webhook.controller.js  # HTTP layer — parse request, respond 202, hand off
│   │
│   ├── services/
│   │   ├── review.service.js      # Orchestrates the full review pipeline
│   │   ├── github.service.js      # All GitHub REST API calls (Octokit)
│   │   └── claude.service.js      # All Anthropic API calls
│   │
│   ├── models/
│   │   ├── Review.js              # Review schema, factory, formatters
│   │   └── PRFile.js              # PRFile schema, factory, isReviewable filter
│   │
│   ├── middleware/
│   │   ├── verifySignature.js     # GitHub HMAC-SHA256 signature check
│   │   ├── requestLogger.js       # Logs method + path + response time
│   │   └── errorHandler.js        # Global error handler (last middleware)
│   │
│   └── utils/
│       ├── diffParser.js          # Parses unified diffs to validate line numbers
│       ├── promptBuilder.js       # Builds the Claude user message from PR data
│       └── logger.js              # Lightweight structured logger
│
├── .env.example
├── .gitignore
└── package.json
```

### Layer responsibilities

| Layer | Responsibility |
|---|---|
| `config/` | All configuration in one place — env vars, prompts, constants |
| `routes/` | URL → handler mapping, route-level middleware |
| `controllers/` | HTTP only — parse request, send response, delegate to services |
| `services/` | Business logic — orchestration, external API calls |
| `models/` | Data shapes — factories, validation, formatters |
| `middleware/` | Cross-cutting concerns — auth, logging, error handling |
| `utils/` | Pure functions — no side effects, no imports from services |

---

## Quick start

```bash
npm install
cp .env.example .env   # fill in your keys
npm start
```

For local dev with auto-reload:
```bash
npm run dev
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | Get from [console.anthropic.com](https://console.anthropic.com) |
| `GITHUB_TOKEN` | ✅ | PAT with `repo` scope, or GitHub App installation token |
| `WEBHOOK_SECRET` | ✅ | `openssl rand -hex 32` |
| `PORT` | — | Default: `3000` |
| `MAX_DIFF_CHARS` | — | Diff truncation limit. Default: `60000` |
| `MAX_COMMENTS` | — | Max inline comments. Default: `15` |
| `CLAUDE_MODEL` | — | Default: `claude-sonnet-4-20250514` |

---

## GitHub webhook setup

1. Go to your repo → **Settings → Webhooks → Add webhook**
2. **Payload URL**: `https://your-public-url/webhook`
3. **Content type**: `application/json`
4. **Secret**: value from `WEBHOOK_SECRET`
5. **Events**: select **Pull requests** only

For local dev, expose port 3000 with:
```bash
ngrok http 3000
```

---

## Deployment

### Railway / Render
Push to GitHub, connect the repo, set env vars in the dashboard. Done.

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY src ./src
EXPOSE 3000
CMD ["node", "src/server.js"]
```

---

## Customising the review

- **Change what Claude looks for**: edit `src/config/prompts.js`
- **Change severity thresholds**: edit `src/models/Review.js`
- **Change diff size / comment limits**: set `MAX_DIFF_CHARS` / `MAX_COMMENTS` in `.env`
- **Add a new route** (e.g. manual trigger): add `src/routes/manual.routes.js` + `src/controllers/manual.controller.js`
