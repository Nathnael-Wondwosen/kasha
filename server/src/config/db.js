import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

// A warm serverless instance handles many requests; reuse one connection pool
// instead of opening a new one per request.
let connectionPromise = null;

export function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.mongoUri, { serverSelectionTimeoutMS: 10_000, maxPoolSize: 10 })
      .then(({ connection }) => {
        console.log(`[db] Connected to MongoDB: ${connection.host}`);
        return connection;
      })
      .catch((err) => {
        // Allow the next request to retry instead of caching the failure.
        connectionPromise = null;
        throw err;
      });
  }
  return connectionPromise;
}
