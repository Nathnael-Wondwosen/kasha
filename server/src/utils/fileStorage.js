import { pipeline } from 'stream/promises';
import mongoose from 'mongoose';

/**
 * Uploaded files live in MongoDB GridFS rather than on disk: Vercel's
 * filesystem is read-only and not shared between instances.
 *
 * - `cvs`:   applicants' CVs. Private; only served through an HR-only route.
 * - `media`: CMS images. Public.
 */
export const BUCKETS = Object.freeze({ cvs: 'cvs', media: 'media' });

function bucket(name) {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: name });
}

function toObjectId(id) {
  if (id instanceof mongoose.Types.ObjectId) return id;
  return mongoose.isValidObjectId(id) ? new mongoose.Types.ObjectId(String(id)) : null;
}

/** Stores a buffer and resolves with the new file's ObjectId. */
export function storeFile(bucketName, { buffer, filename, contentType, metadata = {} }) {
  return new Promise((resolve, reject) => {
    const upload = bucket(bucketName).openUploadStream(filename, {
      metadata: { ...metadata, contentType },
    });
    upload.once('error', reject);
    upload.once('finish', () => resolve(upload.id));
    upload.end(buffer);
  });
}

/** Returns the GridFS file document, or null if the id is invalid or unknown. */
export async function findFile(bucketName, id) {
  const objectId = toObjectId(id);
  if (!objectId) return null;
  const [file] = await bucket(bucketName).find({ _id: objectId }).limit(1).toArray();
  return file || null;
}

/** Best-effort cleanup; never throws (used on error paths). */
export async function deleteFile(bucketName, id) {
  try {
    await bucket(bucketName).delete(toObjectId(id));
  } catch (err) {
    console.warn(`[storage] Could not delete ${bucketName}/${id}:`, err.message);
  }
}

// RFC 6266 / 5987: an ASCII fallback plus the exact UTF-8 name.
function contentDispositionHeader(disposition, filename) {
  const asciiFallback = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  const encoded = encodeURIComponent(filename).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}

/** Streams a stored file to the response with safe headers. */
export async function sendStoredFile(res, bucketName, file, { filename, contentType, disposition, cacheControl }) {
  res.set({
    'Content-Type': contentType || 'application/octet-stream',
    'Content-Length': String(file.length),
    'Content-Disposition': contentDispositionHeader(disposition, filename || file.filename),
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  });
  await pipeline(bucket(bucketName).openDownloadStream(file._id), res);
}
