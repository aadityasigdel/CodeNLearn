(() => {
    let worker = null;
    let workerUrl = null;

    function send(message) {
        parent.postMessage({ channel: "cnl-isolated-worker", ...message }, "*");
    }

    function terminateWorker() {
        if (worker) worker.terminate();
        if (workerUrl) URL.revokeObjectURL(workerUrl);
        worker = null;
        workerUrl = null;
    }

    window.addEventListener("message", (event) => {
        if (event.source !== parent || event.data?.channel !== "cnl-isolated-worker") return;

        if (event.data.type === "start") {
            try {
                if (worker) return;
                const policy = document.createElement("meta");
                policy.httpEquiv = "Content-Security-Policy";
                policy.content = event.data.csp;
                document.head.appendChild(policy);
                workerUrl = URL.createObjectURL(new Blob([event.data.workerSource], { type: "text/javascript" }));
                worker = new Worker(workerUrl);
                worker.onmessage = (workerEvent) => send({ type: "worker-message", message: workerEvent.data });
                worker.onerror = (workerEvent) => send({ type: "worker-error", message: workerEvent.message });
                worker.onmessageerror = () => send({ type: "worker-error", message: "Invalid message from the code runner." });
                send({ type: "started" });
            } catch (error) {
                terminateWorker();
                send({ type: "worker-error", message: error.message || "Could not start the isolated code runner." });
            }
        } else if (event.data.type === "worker-message" && worker) {
            worker.postMessage(event.data.message);
        } else if (event.data.type === "terminate") {
            terminateWorker();
        }
    });

    send({ type: "ready" });
})();
