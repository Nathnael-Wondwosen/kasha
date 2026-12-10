import express from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { JWT_ALGORITHM, requireAuth } from '../middleware/auth.js';
import { registerLoginAttempt, recordLoginSuccess } from '../middleware/loginThrottle.js';
import { logActivity } from '../utils/activityLogger.js';

const router = express.Router();

// When the email is unknown, still run one bcrypt comparison so response time
// does not reveal which staff emails exist.
let timingDummyHashPromise = null;
function spendPasswordCheckTime(password) {
  timingDummyHashPromise ??= User.hashPassword('kasha-timing-equalizer');
  return timingDummyHashPromise.then((hash) => User.comparePassword(password, hash)).then(() => false);
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const normalizedEmail = email.toLowerCase().trim();

    const throttle = await registerLoginAttempt(req.ip, normalizedEmail);
    if (!throttle.allowed) {
      const minutes = Math.ceil(throttle.retryAfterSeconds / 60);
      res.set('Retry-After', String(throttle.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many sign-in attempts. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    const passwordValid = user ? await user.verifyPassword(password) : await spendPasswordCheckTime(password);
    if (!user || !passwordValid || !user.active) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await recordLoginSuccess(req.ip, normalizedEmail);

    user.lastLoginAt = new Date();
    await user.save();

    const token = jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.jwtExpiresIn,
    });

    await logActivity({
      user,
      action: 'login',
      entityType: 'User',
      entityId: user._id,
      summary: `${user.name} signed in`,
    });

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

export default router;
