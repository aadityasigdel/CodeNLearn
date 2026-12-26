import { useEffect, useRef, useState } from "react";
import { useToast } from "../../context/ToastContext";

const PYTHON_KEYWORDS = new Set([
    "False",
    "None",
    "True",
    "and",
    "as",
    "assert",
    "break",
    "class",
    "continue",
    "def",
    "elif",
    "else",
    "except",
    "finally",
    "for",
    "from",
    "global",
    "if",
    "import",
    "in",
    "is",
    "lambda",
    "not",
    "or",
    "pass",
    "raise",
    "return",
    "try",
    "while",
    "with",
    "yield",
]);

const PYTHON_BUILTINS = new Set(["print", "input", "int", "str", "float", "range", "len", "Exception"]);

/**
 * Pure React token highlighter for Python snippets (no dangerouslySetInnerHTML).
 */
function highlightPythonLine(line) {
    const tokens = [];
    let i = 0;

    while (i < line.length) {
        const ch = line[i];

        if (ch === "#") {
            tokens.push(
                <span key={i} className="text-code-comment italic">
                    {line.slice(i)}
                </span>
            );
            break;
        }

        if (ch === '"' || ch === "'") {
            const quote = ch;
            let end = i + 1;
            while (end < line.length && line[end] !== quote) {
                if (line[end] === "\\") end += 1;
                end += 1;
            }
            const strVal = line.slice(i, Math.min(end + 1, line.length));
            tokens.push(
                <span key={i} className="text-code-string">
                    {strVal}
                </span>
            );
            i = end + 1;
            continue;
        }

        if (/[A-Za-z_]/.test(ch)) {
            let end = i + 1;
            while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
                end += 1;
            }
            const word = line.slice(i, end);
            if (PYTHON_KEYWORDS.has(word)) {
                tokens.push(
                    <span key={i} className="text-code-keyword font-semibold">
                        {word}
                    </span>
                );
            } else if (PYTHON_BUILTINS.has(word)) {
                tokens.push(
                    <span key={i} className="text-code-builtin">
                        {word}
                    </span>
                );
            } else {
                tokens.push(word);
            }
            i = end;
            continue;
        }

        if (/[0-9]/.test(ch)) {
            let end = i + 1;
            while (end < line.length && /[0-9.]/.test(line[end])) {
                end += 1;
            }
            tokens.push(
                <span key={i} className="text-code-number">
                    {line.slice(i, end)}
                </span>
            );
            i = end;
            continue;
        }

        tokens.push(ch);
        i += 1;
    }

    return tokens;
}

// eslint-disable-next-line react/prop-types
export default function CodeBlock({ code, language = "python", caption = "" }) {
    const [copyState, setCopyState] = useState("idle");
    const timerRef = useRef(null);
    const { showToast } = useToast();

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleCopy = async () => {
        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(code);
                setCopyState("copied");
                showToast("Code copied to clipboard.", { variant: "success" });
            } else {
                setCopyState("unavailable");
                showToast("Clipboard is unavailable in this browser.", { variant: "warning" });
            }
        } catch {
            setCopyState("unavailable");
            showToast("Could not copy code to clipboard.", { variant: "warning" });
        }
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopyState("idle"), 2000);
    };

    const lines = String(code || "").split("\n");

    return (
        <div className="my-4 overflow-hidden rounded-card border border-code-fg/20 bg-code-bg text-code-fg shadow-raised">
            <div className="flex items-center justify-between border-b border-code-fg/15 bg-code-fg/10 px-4 py-2 text-xs">
                <div className="flex items-center gap-2">
                    <span className="font-semibold uppercase tracking-wider text-code-keyword">
                        {language}
                    </span>
                    {caption && <span className="text-code-fg/80">— {caption}</span>}
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy code snippet"
                    className="min-h-9 rounded-control bg-code-fg/15 px-3 py-1 font-medium text-code-fg transition-colors hover:bg-code-fg/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-code-keyword [@media(pointer:coarse)]:min-h-11"
                >
                    {copyState === "copied"
                        ? "Copied!"
                        : copyState === "unavailable"
                        ? "Copy unavailable"
                        : "Copy"}
                </button>
                <span role="status" className="sr-only">
                    {copyState === "copied" ? "Clipboard updated" : copyState === "unavailable" ? "Clipboard is not available" : ""}
                </span>
            </div>
            <pre
                role="region"
                aria-label={`${language} code`}
                tabIndex={0}
                className="overflow-x-auto p-4 font-mono text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-code-keyword"
            >
                <code>
                    {lines.map((line, idx) => (
                        <div key={idx}>
                            {language === "python" ? highlightPythonLine(line) : line}
                        </div>
                    ))}
                </code>
            </pre>
        </div>
    );
}
