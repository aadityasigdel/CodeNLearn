/* eslint-disable react/prop-types */
import { python } from "@codemirror/lang-python";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useRef } from "react";

const editorTheme = EditorView.theme({
    "&": {
        minHeight: "18rem",
        fontSize: "14px",
        color: "rgb(var(--color-ink))",
        backgroundColor: "rgb(var(--color-raised))",
    },
    "&.cm-focused": { outline: "2px solid rgb(var(--color-accent))", outlineOffset: "-2px" },
    ".cm-scroller": { fontFamily: "var(--font-mono)" },
    ".cm-gutters": {
        backgroundColor: "rgb(var(--color-sunken))",
        color: "rgb(var(--color-muted))",
        borderRight: "1px solid rgb(var(--color-line))",
    },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "rgb(var(--color-sunken) / 0.6)" },
    ".cm-cursor": { borderLeftColor: "rgb(var(--color-ink))" },
});

// CodeMirror 6 editor. The content area is labelled via EditorView.contentAttributes
// so screen readers announce it (Phase 4 accessibility requirement).
// Python gets syntax highlighting from the installed @codemirror/lang-python. JavaScript is
// shown without highlighting until @codemirror/lang-javascript is approved and installed.
export default function CodeEditor({ value, onChange, ariaLabel = "Code editor", readOnly = false, language }) {
    const hostRef = useRef(null);
    const viewRef = useRef(null);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
        onChangeRef.current = onChange;
    });

    useEffect(() => {
        const view = new EditorView({
            doc: value,
            extensions: [
                basicSetup,
                editorTheme,
                ...(language === "python" ? [python()] : []),
                EditorView.contentAttributes.of({ "aria-label": ariaLabel }),
                EditorView.editable.of(!readOnly),
                EditorView.updateListener.of((update) => {
                    if (update.docChanged && onChangeRef.current) {
                        onChangeRef.current(update.state.doc.toString());
                    }
                }),
            ],
            parent: hostRef.current,
        });
        viewRef.current = view;
        return () => {
            view.destroy();
            viewRef.current = null;
        };
        // The editor is recreated only when its label, language or read-only mode changes;
        // later value changes are synced by the effect below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ariaLabel, readOnly, language]);

    useEffect(() => {
        const view = viewRef.current;
        if (view && view.state.doc.toString() !== value) {
            view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
        }
    }, [value]);

    return <div ref={hostRef} className="overflow-hidden rounded-control border border-line-strong" />;
}
