const UNIT_MS = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };

// Parses TTL strings such as "15m", "12h", "7d" (the same format env.js validates).
export function parseDurationMs(value) {
    const match = /^(\d+)([smhd])$/.exec(value);
    if (!match) throw new Error(`Invalid duration: ${value}`);
    return Number(match[1]) * UNIT_MS[match[2]];
}
