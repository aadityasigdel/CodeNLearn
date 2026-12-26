import net from "node:net";
import tls from "node:tls";

// Zero-dependency lightweight RESP2 Redis client supporting redis:// and rediss://.
// Implements strict length-prefixed framing, command timeouts, and fail-fast error handling.

export function encodeRespCommand(args) {
    const chunks = [Buffer.from(`*${args.length}\r\n`, "utf8")];
    for (const arg of args) {
        const buf = Buffer.isBuffer(arg) ? arg : Buffer.from(String(arg), "utf8");
        chunks.push(Buffer.from(`$${buf.length}\r\n`, "utf8"), buf, Buffer.from("\r\n", "utf8"));
    }
    return Buffer.concat(chunks);
}

export class RespParser {
    constructor() {
        this.buffer = Buffer.alloc(0);
    }

    push(chunk) {
        this.buffer = this.buffer.length === 0 ? chunk : Buffer.concat([this.buffer, chunk]);
        const frames = [];
        while (this.buffer.length > 0) {
            const parsed = this.#parseAt(0);
            if (!parsed) break;
            frames.push(parsed.value);
            this.buffer = this.buffer.subarray(parsed.nextOffset);
        }
        return frames;
    }

    #readLine(offset) {
        const idx = this.buffer.indexOf("\r\n", offset);
        if (idx === -1) return null;
        return { line: this.buffer.toString("utf8", offset, idx), nextOffset: idx + 2 };
    }

    #parseAt(offset) {
        if (offset >= this.buffer.length) return null;
        const prefix = String.fromCharCode(this.buffer[offset]);
        const header = this.#readLine(offset + 1);
        if (!header) return null;

        if (prefix === "+") return { value: header.line, nextOffset: header.nextOffset };
        if (prefix === "-") return { value: new Error(header.line), nextOffset: header.nextOffset };
        if (prefix === ":") return { value: Number(header.line), nextOffset: header.nextOffset };

        if (prefix === "$") {
            const len = Number(header.line);
            if (len === -1) return { value: null, nextOffset: header.nextOffset };
            const end = header.nextOffset + len;
            if (this.buffer.length < end + 2) return null;
            const value = this.buffer.toString("utf8", header.nextOffset, end);
            return { value, nextOffset: end + 2 };
        }

        if (prefix === "*") {
            const count = Number(header.line);
            if (count === -1) return { value: null, nextOffset: header.nextOffset };
            const items = [];
            let cursor = header.nextOffset;
            for (let i = 0; i < count; i += 1) {
                const item = this.#parseAt(cursor);
                if (!item) return null;
                items.push(item.value);
                cursor = item.nextOffset;
            }
            return { value: items, nextOffset: cursor };
        }

        throw new Error(`Unsupported RESP prefix: ${prefix}`);
    }
}

export class RedisClient {
    constructor(redisUrl, { connectTimeoutMs = 2000, commandTimeoutMs = 1500, logger } = {}) {
        const parsed = new URL(redisUrl);
        if (parsed.protocol !== "redis:" && parsed.protocol !== "rediss:") {
            throw new Error("REDIS_URL must use redis:// or rediss://");
        }
        this.url = parsed;
        this.tls = parsed.protocol === "rediss:";
        this.host = parsed.hostname;
        this.port = Number(parsed.port || 6379);
        this.username = parsed.username ? decodeURIComponent(parsed.username) : "";
        this.password = parsed.password ? decodeURIComponent(parsed.password) : "";
        const dbMatch = /^\/(\d+)$/.exec(parsed.pathname || "");
        this.db = dbMatch ? Number(dbMatch[1]) : 0;
        this.connectTimeoutMs = connectTimeoutMs;
        this.commandTimeoutMs = commandTimeoutMs;
        this.logger = logger;

        this.socket = null;
        this.connectPromise = null;
        this.pending = [];
        this.parser = new RespParser();
        this.closed = false;
    }

    async #ensureConnected() {
        if (this.closed) throw new Error("Redis client is closed");
        if (this.socket && !this.socket.destroyed && this.socket.writable) return this.socket;
        if (this.connectPromise) return this.connectPromise;

        this.connectPromise = this.#connect().finally(() => {
            this.connectPromise = null;
        });
        return this.connectPromise;
    }

    async #connect() {
        const socket = await new Promise((resolve, reject) => {
            const conn = this.tls
                ? tls.connect({ host: this.host, port: this.port, servername: this.host })
                : net.createConnection({ host: this.host, port: this.port });
            conn.setNoDelay(true);
            conn.setKeepAlive(true, 15_000);

            const timer = setTimeout(() => {
                conn.destroy(new Error("Redis connection timed out"));
                reject(new Error("Redis connection timed out"));
            }, this.connectTimeoutMs);
            timer.unref();

            const onConnect = () => {
                clearTimeout(timer);
                conn.removeListener("error", onError);
                resolve(conn);
            };
            const onError = (err) => {
                clearTimeout(timer);
                conn.destroy();
                reject(err);
            };

            conn.once(this.tls ? "secureConnect" : "connect", onConnect);
            conn.once("error", onError);
        });

        this.socket = socket;
        this.parser = new RespParser();

        socket.on("data", (chunk) => {
            try {
                const frames = this.parser.push(chunk);
                for (const frame of frames) {
                    const waiter = this.pending.shift();
                    if (!waiter) continue;
                    clearTimeout(waiter.timer);
                    if (frame instanceof Error) waiter.reject(frame);
                    else waiter.resolve(frame);
                }
            } catch (err) {
                this.#rejectAll(err);
                socket.destroy();
            }
        });

        socket.on("error", (err) => {
            this.logger?.warn({ err: err.message }, "Redis socket error");
            this.#rejectAll(err);
        });

        socket.on("close", () => {
            if (this.socket === socket) this.socket = null;
            this.#rejectAll(new Error("Redis connection closed"));
        });

        if (this.password) {
            const authArgs = this.username ? ["AUTH", this.username, this.password] : ["AUTH", this.password];
            await this.#writeCommand(socket, authArgs);
        }
        if (this.db > 0) {
            await this.#writeCommand(socket, ["SELECT", String(this.db)]);
        }

        return socket;
    }

    #rejectAll(err) {
        while (this.pending.length > 0) {
            const waiter = this.pending.shift();
            clearTimeout(waiter.timer);
            waiter.reject(err);
        }
    }

    #writeCommand(socket, args) {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                const idx = this.pending.findIndex((item) => item.reject === reject);
                if (idx !== -1) this.pending.splice(idx, 1);
                reject(new Error(`Redis command timeout (${args[0]})`));
            }, this.commandTimeoutMs);
            timer.unref();

            this.pending.push({ resolve, reject, timer });
            socket.write(encodeRespCommand(args));
        });
    }

    async command(...args) {
        const socket = await this.#ensureConnected();
        return this.#writeCommand(socket, args);
    }

    async ping() {
        return this.command("PING");
    }

    async get(key) {
        return this.command("GET", key);
    }

    async set(key, value, ttlMs) {
        if (ttlMs && ttlMs > 0) {
            return this.command("SET", key, value, "PX", String(Math.max(1, Math.round(ttlMs))));
        }
        return this.command("SET", key, value);
    }

    async del(...keys) {
        if (keys.length === 0) return 0;
        return this.command("DEL", ...keys);
    }

    async incr(key) {
        return this.command("INCR", key);
    }

    async decr(key) {
        return this.command("DECR", key);
    }

    async pexpire(key, ttlMs) {
        return this.command("PEXPIRE", key, String(Math.max(1, Math.round(ttlMs))));
    }

    async pttl(key) {
        return this.command("PTTL", key);
    }

    async close() {
        this.closed = true;
        if (!this.socket) return;
        const socket = this.socket;
        this.socket = null;
        try {
            if (!socket.destroyed && socket.writable) {
                socket.end(encodeRespCommand(["QUIT"]));
                return;
            }
        } catch {
            // Ignore shutdown flush error.
        }
        socket.destroy();
    }
}
