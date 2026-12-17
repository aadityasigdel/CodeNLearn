/* global importScripts */

// TypeScript transpile worker (Phase 4C). Classic, self-contained Web Worker (no imports),
// so it works unchanged in Vite dev and production builds.
//
// The TypeScript compiler is loaded lazily from a pinned CDN version on the first message and
// then kept warm. This worker only transpiles (types are erased, syntax errors are reported);
// the resulting JavaScript is executed by the existing JavaScript runner worker.

const TYPESCRIPT_VERSION = "5.6.3";
const TYPESCRIPT_URL = "https://cdn.jsdelivr.net/npm/typescript@" + TYPESCRIPT_VERSION + "/lib/typescript.js";

let compiler = null;

function ensureCompiler() {
    if (!compiler) {
        importScripts(TYPESCRIPT_URL);
        compiler = self.ts;
        if (!compiler || typeof compiler.transpileModule !== "function") {
            compiler = null;
            throw new Error("The TypeScript compiler did not initialise.");
        }
    }
    return compiler;
}

function describeDiagnostic(ts, diagnostic) {
    const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
    if (diagnostic.file && typeof diagnostic.start === "number") {
        const position = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
        return "Line " + (position.line + 1) + ": " + text;
    }
    return text;
}

self.onmessage = (event) => {
    const message = event.data || {};

    if (message.type === "init") {
        try {
            ensureCompiler();
            self.postMessage({ type: "ready" });
        } catch (error) {
            self.postMessage({ type: "init-error", message: String((error && error.message) || error) });
        }
        return;
    }

    if (message.type === "transpile") {
        try {
            const ts = ensureCompiler();
            const output = ts.transpileModule(String(message.code), {
                reportDiagnostics: true,
                compilerOptions: {
                    target: ts.ScriptTarget.ES2020,
                    module: ts.ModuleKind.ESNext,
                },
            });
            const diagnostics = (output.diagnostics || []).map((diagnostic) => describeDiagnostic(ts, diagnostic));
            self.postMessage({ type: "transpiled", id: message.id, js: output.outputText, diagnostics });
        } catch (error) {
            self.postMessage({
                type: "transpiled",
                id: message.id,
                js: "",
                diagnostics: [String((error && error.message) || error)],
            });
        }
    }
};
