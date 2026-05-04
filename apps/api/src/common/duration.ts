/**
 * Parse an env-supplied duration that may be either:
 *   - a pure number string in seconds: "900", "2592000"
 *   - a JWT-style timespan: "15m", "30d", "24h", "1y"
 *
 * Returns a value safe to pass to JWT signAsync's `expiresIn` option,
 * AND an absolute milliseconds value (for cookie maxAge etc.).
 */
export type ParsedDuration = { jwt: number | string; ms: number };

const UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 60 * 60_000,
  d: 24 * 60 * 60_000,
  w: 7 * 24 * 60 * 60_000,
  y: 365 * 24 * 60 * 60_000,
};

export function parseDuration(raw: string | undefined, fallbackSeconds: number): ParsedDuration {
  if (raw == null || raw === '') return { jwt: fallbackSeconds, ms: fallbackSeconds * 1000 };
  const trimmed = String(raw).trim();
  // Pure integer seconds
  if (/^\d+$/.test(trimmed)) {
    const n = Number(trimmed);
    return { jwt: n, ms: n * 1000 };
  }
  // Timespan suffix
  const m = /^(\d+)\s*([smhdwy])$/i.exec(trimmed);
  if (m) {
    const n = Number(m[1]);
    const unit = m[2].toLowerCase();
    return { jwt: trimmed, ms: n * UNIT_MS[unit] };
  }
  // Unparseable — fall back, log nothing here (caller can warn)
  return { jwt: fallbackSeconds, ms: fallbackSeconds * 1000 };
}
