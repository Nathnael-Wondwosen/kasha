import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

// Long-running server for local development and non-serverless hosts.
// On Vercel, api/index.mjs exports the same app as a serverless function.
connectDatabase()
  .then(() => {
    app.listen(env.port, () => {
      console.log(`[api] Server listening on http://localhost:${env.port}`);
    });
  })
  .catch((err) => {
    console.error('[api] Failed to start server:', err);
    process.exit(1);
  });
