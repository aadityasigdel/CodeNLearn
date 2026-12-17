const SANDBOX_CHANNEL = "cnl-isolated-worker";
const SANDBOX_BOOT_TIMEOUT_MS = 10000;

function getOrigin(value) {
    const url = new URL(value, document.baseURI);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new TypeError("Sandbox resources must use HTTP or HTTPS.");
    }
    return url.origin;
}

function createSandboxPolicy(scriptOrigins, connectOrigins) {
    const allowedScriptOrigins = [...new Set(scriptOrigins.map(getOrigin))];
    const allowedConnectOrigins = [...new Set(connectOrigins.map(getOrigin))];
    return [
        "default-src 'none'",
        `script-src 'unsafe-eval' 'wasm-unsafe-eval' blob: ${allowedScriptOrigins.join(" ")}`,
        "worker-src blob:",
        `connect-src ${allowedConnectOrigins.length ? allowedConnectOrigins.join(" ") : "'none'"}`,
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
    ].join("; ");
}

export function createIsolatedWorker({ workerSource, scriptOrigins = [], connectOrigins = [] }) {
    if (typeof workerSource !== "string" || workerSource.length === 0) {
        throw new TypeError("Worker source is required.");
    }
    if (typeof document === "undefined" || typeof window === "undefined") {
        throw new Error("Isolated code execution requires a browser document.");
    }
    const csp = createSandboxPolicy(scriptOrigins, connectOrigins);

    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.hidden = true;
    frame.src = `${import.meta.env.BASE_URL}sandbox.html`;

    let disposed = false;
    let started = false;
    let onmessage = null;
    let onerror = null;
    const queuedMessages = [];

    const sendToFrame = (message) => {
        if (!disposed && frame.contentWindow) {
            frame.contentWindow.postMessage({ channel: SANDBOX_CHANNEL, ...message }, "*");
        }
    };

    const cleanup = () => {
        if (disposed) return;
        disposed = true;
        clearTimeout(bootTimer);
        window.removeEventListener("message", handleMessage);
        frame.remove();
        queuedMessages.length = 0;
    };

    const fail = (message) => {
        if (disposed) return;
        if (onerror) onerror({ message });
        cleanup();
    };

    const handleMessage = (event) => {
        if (event.source !== frame.contentWindow || event.data?.channel !== SANDBOX_CHANNEL) return;

        if (event.data.type === "ready") {
            sendToFrame({
                type: "start",
                csp,
                workerSource,
            });
        } else if (event.data.type === "started") {
            started = true;
            queuedMessages.splice(0).forEach((message) => sendToFrame({ type: "worker-message", message }));
        } else if (event.data.type === "worker-message") {
            if (onmessage) onmessage({ data: event.data.message });
        } else if (event.data.type === "worker-error") {
            fail(event.data.message || "The isolated code runner crashed.");
        }
    };

    window.addEventListener("message", handleMessage);
    const bootTimer = setTimeout(() => fail("The isolated code runner could not start."), SANDBOX_BOOT_TIMEOUT_MS);
    (document.body || document.documentElement).appendChild(frame);

    return {
        get onmessage() {
            return onmessage;
        },
        set onmessage(handler) {
            onmessage = handler;
        },
        get onerror() {
            return onerror;
        },
        set onerror(handler) {
            onerror = handler;
        },
        postMessage(message) {
            if (disposed) return;
            if (started) sendToFrame({ type: "worker-message", message });
            else queuedMessages.push(message);
        },
        terminate() {
            if (disposed) return;
            sendToFrame({ type: "terminate" });
            cleanup();
        },
    };
}
