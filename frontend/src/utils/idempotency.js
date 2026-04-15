/**
 * Generate a UUID v4 for idempotency keys.
 */
export function generateIdempotencyKey() {
  return crypto.randomUUID();
}
