export function errorHandler(err, _req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the maximum allowed size (5 MB).' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A record with that unique identifier already exists.' });
  }
  console.error('[api:error]', err);
  const status = err.status || 500;
  return res.status(status).json({ error: err.message || 'Internal server error' });
}
