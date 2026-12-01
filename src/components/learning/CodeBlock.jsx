import { useEffect, useRef, useState } from "react";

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
                <span key={i} className="text-emerald-400 italic">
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
                <span key={i} className="text-amber-300">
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
                    <span key={i} className="text-sky-300 font-semibold">
                        {word}
                    </span>
                );
            } else if (PYTHON_BUILTINS.has(word)) {
                tokens.push(
                    <span key={i} className="text-purple-300">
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
                <span key={i} className="text-orange-300">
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
            } else {
                setCopyState("unavailable");
            }
        } catch {
            setCopyState("unavailable");
        }
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopyState("idle"), 2000);
    };

    const lines = String(code || "").split("\n");

    return (
        <div className="my-4 rounded-lg overflow-hidden border border-gray-800 bg-gray-900 text-gray-100 shadow-sm">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 text-xs">
                <div className="flex items-center gap-2">
                    <span className="uppercase tracking-wider font-semibold text-blue-300">
                        {language}
                    </span>
                    {caption && <span className="text-gray-300">— {caption}</span>}
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy code snippet"
                    className="px-2.5 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-100 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                    {copyState === "copied"
                        ? "Copied!"
                        : copyState === "unavailable"
                        ? "Copy unavailable"
                        : "Copy"}
                </button>
            </div>
            <pre className="p-4 text-sm font-mono overflow-x-auto leading-relaxed">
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
