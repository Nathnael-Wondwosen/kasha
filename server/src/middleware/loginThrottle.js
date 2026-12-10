import crypto from 'crypto';
import { MongoRateLimitStore } from '../utils/mongoRateLimitStore.js';

const WINDOW_MS = 15 * 60 * 1000;
// Per client IP: stops one machine from guessing quickly.
const MAX_ATTEMPTS_PER_IP = 10;
// Per account: stops many machines (a botnet) from guessing one password.
const MAX_ATTEMPTS_PER_ACCOUNT = 10;

const ipStore = new MongoRateLimitStore({ prefix: 'login-ip', windowMs: WINDOW_MS });
const accountStore = new MongoRateLimitStore({ prefix: 'login-account', windowMs: WINDOW_MS });

// Hash emails so the rate_limits collection holds no addresses and keys stay
// a fixed size whatever the client sends.
function accountKey(normalizedEmail) {
  return crypto.createHash('sha256').update(normalizedEmail).digest('hex');
}

/**
 * Counts a sign-in attempt before the password is checked. Counting first
 * (one atomic increment) means a burst of parallel requests cannot all slip
 * past the limit. A successful sign-in is taken back off afterwards with
 * recordLoginSuccess(), so only failures accumulate.
 *
 * Everything is awaited before the response is sent: serverless functions
 * may be frozen right after responding, so no bookkeeping can be left for
 * later.
 *
 * @returns {{ allowed: true } | { allowed: false, retryAfterSeconds: number }}
 */
export async function registerLoginAttempt(ip, normalizedEmail) {
  const [ipState, accountState] = await Promise.all([
    ipStore.increment(ip),
    accountStore.increment(accountKey(normalizedEmail)),
  ]);

  const blockedUntil = [];
  if (ipState.totalHits > MAX_ATTEMPTS_PER_IP) blockedUntil.push(ipState.resetTime.getTime());
  if (accountState.totalHits > MAX_ATTEMPTS_PER_ACCOUNT) blockedUntil.push(accountState.resetTime.getTime());

  if (blockedUntil.length === 0) return { allowed: true };
  const retryAfterSeconds = Math.max(1, Math.ceil((Math.max(...blockedUntil) - Date.now()) / 1000));
  return { allowed: false, retryAfterSeconds };
}

export async function recordLoginSuccess(ip, normalizedEmail) {
  // The owner proved they know the password, so clear the account's failures.
  // The IP keeps its earlier failures so one valid login cannot be used to
  // reset guessing against other accounts.
  await Promise.all([ipStore.decrement(ip), accountStore.resetKey(accountKey(normalizedEmail))]);
}
