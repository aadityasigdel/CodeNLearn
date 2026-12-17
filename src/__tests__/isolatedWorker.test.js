import { afterEach, describe, expect, it, vi } from "vitest";
import { createIsolatedWorker } from "../services/execution/isolatedWorker";

const workerSource = 'self.onmessage = () => self.postMessage("ok");';

function sendFromFrame(frame, data) {
    window.dispatchEvent(
        new MessageEvent("message", {
            source: frame.contentWindow,
            data: { channel: "cnl-isolated-worker", ...data },
        }),
    );
}

describe("createIsolatedWorker", () => {
    afterEach(() => {
        document.querySelectorAll("iframe").forEach((frame) => frame.remove());
        vi.useRealTimers();
    });

    it("uses an opaque-origin sandbox and forwards queued worker messages", () => {
        const worker = createIsolatedWorker({ workerSource });
        const frame = document.querySelector("iframe");
        const postMessage = vi.spyOn(frame.contentWindow, "postMessage");
        const onmessage = vi.fn();
        worker.onmessage = onmessage;
        worker.postMessage({ type: "init" });

        expect(frame.getAttribute("sandbox")).toBe("allow-scripts");
        expect(frame.src).toBe(`${window.location.origin}/sandbox.html`);

        sendFromFrame(frame, { type: "ready" });
        const start = postMessage.mock.calls[0][0];
        expect(start).toMatchObject({
            type: "start",
            workerSource,
        });
        expect(start.csp).toContain("connect-src 'none'");
        expect(start.csp).toContain("'unsafe-eval'");
        expect(start.csp).not.toContain(window.location.origin);

        sendFromFrame(frame, { type: "started" });
        expect(postMessage).toHaveBeenLastCalledWith(
            { channel: "cnl-isolated-worker", type: "worker-message", message: { type: "init" } },
            "*",
        );

        sendFromFrame(frame, { type: "worker-message", message: { status: "passed" } });
        expect(onmessage).toHaveBeenCalledWith({ data: { status: "passed" } });

        worker.terminate();
        expect(document.querySelector("iframe")).toBeNull();
    });

    it("limits Python runtime network access to its CDN origin", () => {
        const worker = createIsolatedWorker({
            workerSource,
            scriptOrigins: ["https://cdn.jsdelivr.net"],
            connectOrigins: ["https://cdn.jsdelivr.net"],
        });
        const frame = document.querySelector("iframe");
        const postMessage = vi.spyOn(frame.contentWindow, "postMessage");

        sendFromFrame(frame, { type: "ready" });

        expect(postMessage.mock.calls[0][0].csp).toContain("connect-src https://cdn.jsdelivr.net");
        worker.terminate();
    });

    it("rejects non-HTTP connect origins before creating a frame", () => {
        expect(() => createIsolatedWorker({ workerSource, connectOrigins: ["javascript:alert(1)"] })).toThrow(
            /HTTP or HTTPS/,
        );
        expect(document.querySelector("iframe")).toBeNull();
    });

    it("reports sandbox startup failures and removes the frame", () => {
        vi.useFakeTimers();
        const worker = createIsolatedWorker({ workerSource });
        const frame = document.querySelector("iframe");
        const onerror = vi.fn();
        worker.onerror = onerror;

        vi.advanceTimersByTime(10000);

        expect(onerror).toHaveBeenCalledWith({ message: "The isolated code runner could not start." });
        expect(frame.isConnected).toBe(false);
    });
});
