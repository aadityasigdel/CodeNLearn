(() => {
    const DEFAULT_MAX_OUTPUT_BYTES = 50 * 1024;
    const TRUNCATION_NOTICE = "Output truncated.";

    function utf8Length(character) {
        const codePoint = character.codePointAt(0);
        if (codePoint <= 0x7f) return 1;
        if (codePoint <= 0x7ff) return 2;
        if (codePoint <= 0xffff) return 3;
        return 4;
    }

    function createOutputBuffer(requestedLimit = DEFAULT_MAX_OUTPUT_BYTES) {
        const safeLimit = Number.isFinite(requestedLimit)
            ? Math.min(DEFAULT_MAX_OUTPUT_BYTES, Math.max(64, Math.floor(requestedLimit)))
            : DEFAULT_MAX_OUTPUT_BYTES;
        const noticeBytes = TRUNCATION_NOTICE.length;
        const contentLimit = safeLimit - noticeBytes - 1;
        const streams = { stdout: [], stderr: [] };
        let bytesWritten = 0;
        let truncated = false;

        function write(stream, value) {
            if (truncated || !Object.hasOwn(streams, stream)) return;

            const text = String(value);
            const available = contentLimit - bytesWritten - 1;
            if (available < 0) {
                truncated = true;
                return;
            }

            let prefix = "";
            let prefixBytes = 0;
            for (const character of text) {
                const characterBytes = utf8Length(character);
                if (prefixBytes + characterBytes > available) {
                    truncated = true;
                    break;
                }
                prefix += character;
                prefixBytes += characterBytes;
            }

            if (prefix.length < text.length) truncated = true;
            streams[stream].push(prefix);
            bytesWritten += prefixBytes + 1;
        }

        return {
            write,
            snapshot() {
                return {
                    stdout: [...streams.stdout],
                    stderr: truncated ? [...streams.stderr, TRUNCATION_NOTICE] : [...streams.stderr],
                    outputTruncated: truncated,
                };
            },
        };
    }

    globalThis.CNLCreateOutputBuffer = createOutputBuffer;
})();
