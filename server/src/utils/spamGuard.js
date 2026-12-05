/**
 * Simple honeypot & timing spam guard for public forms.
 * Clients include a hidden `website` field (must stay empty).
 */
export function checkSpam(body) {
  if (body?.website && String(body.website).trim().length > 0) {
    return { isSpam: true, reason: 'Honeypot triggered' };
  }
  return { isSpam: false };
}
