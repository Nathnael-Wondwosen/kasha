// Vercel serverless entry point. vercel.json rewrites every /api/* request
// here; Express still sees the original URL and routes it as usual.
export { default } from '../server/src/app.js';
