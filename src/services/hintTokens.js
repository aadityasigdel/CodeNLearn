// Local hint-token wallet (3/3 tokens, refreshes daily).
// Kept in its own versioned key so StudySpace v2 cloud-sync schema stays strictly unchanged.

const HINT_TOKENS_KEY = "cnl:v1:hintTokens";
export const MAX_HINT_TOKENS = 3;

function todayKey(now = new Date()) {
    return now.toISOString().slice(0, 10);
}

export function loadHintTokens(now = new Date()) {
    const today = todayKey(now);
    try {
        const raw = globalThis.localStorage?.getItem(HINT_TOKENS_KEY);
        if (!raw) {
            return { remaining: MAX_HINT_TOKENS, max: MAX_HINT_TOKENS, lastRefreshedDate: today };
        }
        const parsed = JSON.parse(raw);
        if (parsed.lastRefreshedDate !== today) {
            const refreshed = { remaining: MAX_HINT_TOKENS, max: MAX_HINT_TOKENS, lastRefreshedDate: today };
            globalThis.localStorage?.setItem(HINT_TOKENS_KEY, JSON.stringify(refreshed));
            return refreshed;
        }
        const remaining = Number.isInteger(parsed.remaining)
            ? Math.max(0, Math.min(MAX_HINT_TOKENS, parsed.remaining))
            : MAX_HINT_TOKENS;
        return { remaining, max: MAX_HINT_TOKENS, lastRefreshedDate: today };
    } catch {
        return { remaining: MAX_HINT_TOKENS, max: MAX_HINT_TOKENS, lastRefreshedDate: today };
    }
}

export function consumeHintToken(now = new Date()) {
    const current = loadHintTokens(now);
    if (current.remaining <= 0) {
        return { ok: false, state: current };
    }
    const next = {
        remaining: current.remaining - 1,
        max: MAX_HINT_TOKENS,
        lastRefreshedDate: current.lastRefreshedDate,
    };
    try {
        globalThis.localStorage?.setItem(HINT_TOKENS_KEY, JSON.stringify(next));
    } catch {
        // Ignore storage quota errors.
    }
    return { ok: true, state: next };
}
