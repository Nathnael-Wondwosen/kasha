import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false }
);

export const Counter = mongoose.model('Counter', counterSchema);

/**
 * Atomically returns the next number in the named sequence (1, 2, 3, ...).
 * Safe under concurrency: MongoDB applies each $inc exactly once.
 */
export async function nextSequence(name) {
  const update = { $inc: { seq: 1 } };
  const options = { upsert: true, returnDocument: 'after', lean: true };
  try {
    return (await Counter.findOneAndUpdate({ _id: name }, update, options)).seq;
  } catch (err) {
    // The very first two calls for a new sequence can race to insert it.
    if (err.code !== 11000) throw err;
    return (await Counter.findOneAndUpdate({ _id: name }, update, options)).seq;
  }
}
