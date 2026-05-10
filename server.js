import 'dotenv/config';
import app from './app.js';
import { config } from './config/env.js';

app.listen(config.PORT, () => {
  console.log(`🤖 PR Review Bot running on port ${config.PORT}`);
  console.log(`   Webhook endpoint: http://localhost:${config.PORT}/webhook`);
});
