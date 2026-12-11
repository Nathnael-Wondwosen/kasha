const TAG = /\[(placeholder|sample)\]/i;

/**
 * Key figures an admin has entered AND marked as verified (Admin → Settings & Logs → Key figures).
 * Placeholder or sample figures are never shown on the public site.
 */
export function verifiedFigures(figures = []) {
  return (figures || []).filter(
    (f) => f && f.label?.trim() && f.value?.trim() && !f.isPlaceholder && !TAG.test(f.label) && !TAG.test(f.value),
  );
}
