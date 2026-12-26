import { useState } from "react";
import Button from "./ui/Button";
import Card from "./ui/Card";
import StatusBanner from "./ui/StatusBanner";
import TextField from "./ui/TextField";
import {
    clearRuntimeApiUrl,
    getApiBaseUrl,
    isBackendConfigured,
    isRuntimeApiOverride,
    probeBackendHealth,
    setRuntimeApiUrl,
} from "../services/apiConfig";

// eslint-disable-next-line react/prop-types
export default function BackendConnectionCard({ compact = false, onConnected }) {
    const currentUrl = getApiBaseUrl();
    const isLocalHost =
        typeof globalThis.location?.hostname === "string" &&
        ["localhost", "127.0.0.1"].includes(globalThis.location.hostname);
    const [inputUrl, setInputUrl] = useState(currentUrl || (isLocalHost ? "http://localhost:4000" : ""));
    const [testing, setTesting] = useState(false);
    const [probeResult, setProbeResult] = useState(null);
    const [error, setError] = useState("");
    const connected = isBackendConfigured();
    const hasOverride = isRuntimeApiOverride();

    const handleConnect = async (event) => {
        event.preventDefault();
        setTesting(true);
        setError("");
        setProbeResult(null);
        try {
            const result = await probeBackendHealth(inputUrl);
            const savedUrl = setRuntimeApiUrl(result.url);
            setProbeResult(result);
            if (typeof onConnected === "function") onConnected(savedUrl, result);
        } catch (err) {
            setError(err.message || "Could not reach backend server.");
        } finally {
            setTesting(false);
        }
    };

    const handleDisconnect = () => {
        clearRuntimeApiUrl();
        setProbeResult(null);
        setError("");
    };

    return (
        <Card className={compact ? "space-y-3 p-4" : "space-y-4 p-6"}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">Backend Server Connection</h2>
                    <p className="mt-1 text-sm text-muted">
                        {connected
                            ? `Connected to ${currentUrl}${hasOverride ? " (custom runtime endpoint)" : " (configured at build)"}.`
                            : "Connect a running Phase 7 Node + PostgreSQL server (such as http://localhost:4000 or a deployed Render/Railway URL) to enable accounts, global leaderboard, admin review, and cloud sync."}
                    </p>
                </div>
                <span
                    className={`rounded-full px-3 py-1 font-mono text-xs font-medium ${
                        connected ? "bg-ok/15 text-ok" : "bg-sunken text-muted"
                    }`}
                >
                    {connected ? "Connected" : "Local Mode"}
                </span>
            </div>

            {error && <StatusBanner variant="error">{error}</StatusBanner>}

            {probeResult && (
                <StatusBanner variant={probeResult.ready ? "success" : "warning"}>
                    Connected to {probeResult.url} — API healthy{probeResult.ready ? ", PostgreSQL ready" : " (database not ready yet)"}
                    {probeResult.cacheMode && probeResult.cacheMode !== "unknown" ? `, cache: ${probeResult.cacheMode}` : ""}.
                </StatusBanner>
            )}

            <form onSubmit={handleConnect} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                    <TextField
                        id="backend-api-url"
                        label="Backend API URL"
                        type="url"
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        placeholder="https://your-api.onrender.com"
                        required
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={testing}>
                        {testing ? "Testing…" : connected ? "Update & Test" : "Connect & Test"}
                    </Button>
                    {hasOverride && (
                        <Button type="button" variant="secondary" onClick={handleDisconnect}>
                            Use Local Only
                        </Button>
                    )}
                </div>
            </form>
        </Card>
    );
}
