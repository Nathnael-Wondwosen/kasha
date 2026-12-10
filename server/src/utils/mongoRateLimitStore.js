import mongoose from 'mongoose';

const COLLECTION = 'rate_limits';

let ttlIndexPromise = null;

function collection() {
  return mongoose.connection.db.collection(COLLECTION);
}

// MongoDB's TTL monitor deletes expired windows (roughly once a minute);
// increment() also treats an expired-but-not-yet-deleted window as fresh.
function ensureTtlIndex() {
  if (!ttlIndexPromise) {
    ttlIndexPromise = collection()
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      .catch((err) => {
        ttlIndexPromise = null;
        throw err;
      });
  }
  return ttlIndexPromise;
}

/**
 * Fixed-window hit counter stored in MongoDB, shared by every server or
 * serverless instance. Implements the express-rate-limit Store interface and
 * can also be used directly.
 *
 * Requires an open mongoose connection (see the DB middleware in app.js).
 */
export class MongoRateLimitStore {
  constructor({ prefix, windowMs }) {
    this.prefix = prefix;
    this.windowMs = windowMs;
    this.localKeys = false;
  }

  /** Called by express-rate-limit with the limiter's options. */
  init(options) {
    this.windowMs = options.windowMs;
  }

  #id(key) {
    return `${this.prefix}:${key}`;
  }

  async increment(key) {
    await ensureTtlIndex();
    const now = new Date();
    const windowExpired = {
      $or: [{ $eq: [{ $type: '$expiresAt' }, 'missing'] }, { $lte: ['$expiresAt', now] }],
    };
    // Single atomic update: start a new window or add to the current one.
    const update = [
      {
        $set: {
          hits: { $cond: [windowExpired, 1, { $add: ['$hits', 1] }] },
          expiresAt: { $cond: [windowExpired, new Date(now.getTime() + this.windowMs), '$expiresAt'] },
        },
      },
    ];
    const options = { upsert: true, returnDocument: 'after' };
    const id = this.#id(key);

    let doc;
    try {
      doc = await collection().findOneAndUpdate({ _id: id }, update, options);
    } catch (err) {
      // Two first hits for the same key can race to insert; the loser retries
      // and lands on the document the winner created.
      if (err.code !== 11000) throw err;
      doc = await collection().findOneAndUpdate({ _id: id }, update, options);
    }
    return { totalHits: doc.hits, resetTime: doc.expiresAt };
  }

  async decrement(key) {
    await collection().updateOne(
      { _id: this.#id(key), hits: { $gt: 0 }, expiresAt: { $gt: new Date() } },
      { $inc: { hits: -1 } }
    );
  }

  async resetKey(key) {
    await collection().deleteOne({ _id: this.#id(key) });
  }

  async get(key) {
    const doc = await collection().findOne({ _id: this.#id(key) });
    if (!doc || doc.expiresAt <= new Date()) return undefined;
    return { totalHits: doc.hits, resetTime: doc.expiresAt };
  }
}
