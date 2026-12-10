/**
 * Creates an error whose message is safe to show to API clients.
 * The error handler passes `status` and `message` through as-is.
 */
export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}
