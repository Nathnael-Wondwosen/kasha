import dotenv from 'dotenv';

dotenv.config();

const isVercel = Boolean(process.env.VERCEL);
const nodeEnv = process.env.NODE_ENV || 'development';
// Vercel sets VERCEL=1 on every deployment (preview and production), so treat
// any Vercel runtime as production even if NODE_ENV was not set explicitly.
const isProduction = nodeEnv === 'production' || isVercel;

const DEV_JWT_SECRET = 'dev-only-kasha-secret-change-in-prod';
const MIN_JWT_SECRET_LENGTH = 32;
// Secrets that ship in this repository and must never sign production tokens.
const KNOWN_PUBLIC_SECRETS = new Set([DEV_JWT_SECRET, 'replace-with-a-strong-random-secret-in-production']);
const GENERATE_SECRET_HINT =
  'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"';

// Vercel rejects serverless request bodies over 4.5 MB, so a multipart upload
// (file + form fields + boundaries) has to stay at or below 4 MB there.
const DEFAULT_MAX_UPLOAD_MB = 4;
const VERCEL_MAX_UPLOAD_MB = 4;

function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  let problem = null;
  if (!secret) problem = 'is not set';
  else if (KNOWN_PUBLIC_SECRETS.has(secret)) problem = 'is a placeholder value published in the repository';
  else if (secret.length < MIN_JWT_SECRET_LENGTH) problem = `must be at least ${MIN_JWT_SECRET_LENGTH} characters long`;

  if (!problem) return secret;

  if (isProduction) {
    // Fail closed: a guessable secret would let anyone forge admin tokens.
    throw new Error(`[config] JWT_SECRET ${problem}. Refusing to start in production. ${GENERATE_SECRET_HINT}`);
  }
  console.warn(`[config] JWT_SECRET ${problem}; falling back to an insecure development-only secret.`);
  return secret || DEV_JWT_SECRET;
}

function resolveMongoUri() {
  const uri = process.env.MONGO_URI?.trim();
  if (uri) return uri;
  if (isProduction) {
    throw new Error('[config] MONGO_URI is not set. Refusing to start in production.');
  }
  return 'mongodb://127.0.0.1:27017/kasha_agro_export';
}

function resolveMaxUploadMb() {
  const requested = Number(process.env.MAX_UPLOAD_MB);
  const mb = Number.isFinite(requested) && requested > 0 ? requested : DEFAULT_MAX_UPLOAD_MB;
  if (isVercel && mb > VERCEL_MAX_UPLOAD_MB) {
    console.warn(`[config] MAX_UPLOAD_MB=${mb} exceeds Vercel's request size limit; capping at ${VERCEL_MAX_UPLOAD_MB} MB.`);
    return VERCEL_MAX_UPLOAD_MB;
  }
  return mb;
}

const maxUploadMb = resolveMaxUploadMb();

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv,
  isProduction,
  isVercel,
  // Behind Vercel's edge proxy the client IP arrives in X-Forwarded-For;
  // trusting exactly one hop makes req.ip the real client address.
  trustProxy: isVercel ? 1 : false,
  mongoUri: resolveMongoUri(),
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  maxUploadMb,
  maxUploadBytes: Math.floor(maxUploadMb * 1024 * 1024),
};
