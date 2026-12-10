import multer from 'multer';
import { env } from '../config/env.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(413)
        .json({ error: `Uploaded file exceeds the maximum allowed size (${env.maxUploadMb} MB).` });
    }
    return res.status(400).json({ error: `Upload rejected: ${err.message}` });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A record with that unique identifier already exists.' });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error('[api:error]', err);
  }
  // Internal errors (database, driver, bugs) can carry hostnames or stack
  // details; only expose messages that were written for clients.
  const exposeMessage = err.expose || status < 500;
  return res.status(status).json({ error: exposeMessage ? err.message : 'Internal server error' });
}
