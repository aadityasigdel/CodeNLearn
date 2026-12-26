import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { createCacheService } from "../../src/cache/cacheService.js";
import { LruCache } from "../../src/cache/lruCache.js";
import { encodeRespCommand, RedisClient, RespParser } from "../../src/cache/redisClient.js";

describe("LruCache", () => {
    it("evicts the least recently used entry and honors access promotion", () => {
        const cache = new LruCache({ maxEntries: 2, defaultTtlMs: 10_000 });
        cache.set("a", 1);
        cache.set("b", 2);
        expect(cache.get("a")).toBe(1); // "b" becomes LRU
        cache.set("c", 3);

        expect(cache.get("b")).toBeUndefined();
        expect(cache.get("a")).toBe(1);
        expect(cache.get("c")).toBe(3);
        expect(cache.getStats().evictions).toBe(1);
    });

    it("expires entries cleanly once TTL elapses", () => {
        let clock = 1000;
        const cache = new LruCache({ maxEntries: 10, defaultTtlMs: 500, now: () => clock });
        cache.set("session", { ok: true }, 500);
        expect(cache.get("session")).toEqual({ ok: true });

        clock += 500;
        expect(cache.get("session")).toBeUndefined();
    });
});

describe("createCacheService", () => {
    it("coalesces concurrent misses via single-flight and supports namespace invalidation", async () => {
        const cache = createCacheService({ maxEntries: 50, defaultTtlMs: 10_000 });
        let calls = 0;
        const loader = async () => {
            calls += 1;
            await new Promise((r) => setTimeout(r, 15));
            return [{ id: "c1" }];
        };

        const [first, second, third] = await Promise.all([
            cache.getOrSet("challenges:v1:all", 10_000, loader),
            cache.getOrSet("challenges:v1:all", 10_000, loader),
            cache.getOrSet("challenges:v1:all", 10_000, loader),
        ]);

        expect(calls).toBe(1);
        expect(first).toEqual([{ id: "c1" }]);
        expect(second).toEqual([{ id: "c1" }]);
        expect(third).toEqual([{ id: "c1" }]);
        expect(cache.getStats().singleFlightCoalesced).toBe(2);

        const v1 = await cache.getNamespaceVersion("challenges");
        const v2 = await cache.bumpNamespaceVersion("challenges");
        expect(v2).toBe(v1 + 1);
    });
});

describe("RESP2 parser and RedisClient", () => {
    const servers = [];

    afterEach(async () => {
        await Promise.all(
            servers.splice(0).map(
                (server) =>
                    new Promise((resolve) => {
                        server.close(() => resolve());
                    }),
            ),
        );
    });

    it("encodes and decodes RESP2 frames including arrays, nulls, integers, and split chunks", () => {
        const encoded = encodeRespCommand(["SET", "cnl:test", "hello", "PX", "5000"]);
        expect(encoded.toString("utf8")).toBe("*5\r\n$3\r\nSET\r\n$8\r\ncnl:test\r\n$5\r\nhello\r\n$2\r\nPX\r\n$4\r\n5000\r\n");

        const parser = new RespParser();
        expect(parser.push(Buffer.from("+PONG\r\n:42\r\n$-1\r\n$3\r"))).toEqual(["PONG", 42, null]);
        expect(parser.push(Buffer.from("\nabc\r\n*2\r\n$2\r\nhi\r\n:7\r\n"))).toEqual(["abc", ["hi", 7]]);
    });

    it("connects, sets, gets, increments, and closes cleanly against a RESP server", async () => {
        const kv = new Map();
        const server = net.createServer((socket) => {
            const parser = new RespParser();
            socket.on("error", () => {});
            socket.on("data", (chunk) => {
                const commands = parser.push(chunk);
                for (const cmd of commands) {
                    const op = String(cmd[0]).toUpperCase();
                    if (op === "PING") socket.write("+PONG\r\n");
                    else if (op === "SET") {
                        kv.set(cmd[1], cmd[2]);
                        socket.write("+OK\r\n");
                    } else if (op === "GET") {
                        const val = kv.get(cmd[1]);
                        socket.write(val === undefined ? "$-1\r\n" : `$${Buffer.byteLength(val)}\r\n${val}\r\n`);
                    } else if (op === "INCR") {
                        const next = (Number(kv.get(cmd[1])) || 0) + 1;
                        kv.set(cmd[1], String(next));
                        socket.write(`:${next}\r\n`);
                    } else if (op === "PEXPIRE") {
                        socket.write(":1\r\n");
                    } else if (op === "PTTL") {
                        socket.write(":15000\r\n");
                    } else if (op === "QUIT") {
                        socket.write("+OK\r\n");
                        socket.end();
                    }
                }
            });
        });

        await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
        servers.push(server);
        const { port } = server.address();

        const service = createCacheService({ redisUrl: `redis://127.0.0.1:${port}`, defaultTtlMs: 5000 });
        expect(await service.ping()).toEqual({ mode: "redis", ok: true });
        await service.setJson("k1", { score: 99 }, 5000);
        expect(await service.getJson("k1")).toEqual({ score: 99 });

        const rl = await service.incrementRateWindow("ip:1.2.3.4", 60_000);
        expect(rl.totalHits).toBe(1);
        await service.close();

        // Direct RedisClient close check
        const direct = new RedisClient(`redis://127.0.0.1:${port}`);
        expect(await direct.ping()).toBe("PONG");
        await direct.close();
    });
});
