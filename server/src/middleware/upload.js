import path from 'path';
import multer from 'multer';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

function startsWithBytes(buffer, bytes, offset = 0) {
  return buffer.length >= offset + bytes.length && bytes.every((b, i) => buffer[offset + i] === b);
}

// Accepted formats, identified by their leading bytes ("magic numbers"),
// because the browser-supplied MIME type is chosen by the client.
const CV_FORMATS = [
  {
    extensions: ['.pdf'],
    mime: 'application/pdf',
    matches: (buf) => startsWithBytes(buf, [0x25, 0x50, 0x44, 0x46, 0x2d]), // "%PDF-"
  },
  {
    extensions: ['.doc'],
    mime: 'application/msword',
    matches: (buf) => startsWithBytes(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), // OLE2
  },
  {
    extensions: ['.docx'],
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    matches: (buf) => startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]), // ZIP container
  },
];

const IMAGE_FORMATS = [
  {
    extensions: ['.jpg', '.jpeg'],
    mime: 'image/jpeg',
    matches: (buf) => startsWithBytes(buf, [0xff, 0xd8, 0xff]),
  },
  {
    extensions: ['.png'],
    mime: 'image/png',
    matches: (buf) => startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
  {
    extensions: ['.webp'],
    mime: 'image/webp',
    matches: (buf) =>
      startsWithBytes(buf, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(buf, [0x57, 0x45, 0x42, 0x50], 8), // RIFF....WEBP
  },
];

/**
 * Builds middleware that accepts one file in `field`, holds it in memory
 * (nothing touches disk), and checks both its extension and its content.
 * On success, req.file.detectedMimeType holds the verified MIME type.
 */
function singleFileUpload({ field, formats, label }) {
  const parse = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: env.maxUploadBytes, files: 1, fields: 20, fieldSize: 64 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (formats.some((f) => f.extensions.includes(ext))) return cb(null, true);
      cb(httpError(400, `Only ${label} files are allowed.`));
    },
  }).single(field);

  return (req, res, next) => {
    parse(req, res, (err) => {
      if (err) {
        // Multer limit errors and our own filter errors already carry a status.
        // Anything else is the multipart parser rejecting a malformed body
        // (e.g. "Unexpected end of form"): the client's fault, not a 500.
        const isKnown = err instanceof multer.MulterError || err.status;
        return next(isKnown ? err : httpError(400, 'The upload could not be read. Please try again.'));
      }
      if (!req.file) return next();

      const ext = path.extname(req.file.originalname).toLowerCase();
      const format = formats.find((f) => f.extensions.includes(ext) && f.matches(req.file.buffer));
      if (!format) {
        return next(httpError(400, `The uploaded file is not a valid ${label} file.`));
      }
      req.file.detectedMimeType = format.mime;
      next();
    });
  };
}

export const uploadCv = singleFileUpload({ field: 'cv', formats: CV_FORMATS, label: 'PDF, DOC, or DOCX' });
export const uploadImage = singleFileUpload({ field: 'file', formats: IMAGE_FORMATS, label: 'JPG, PNG, or WebP' });
