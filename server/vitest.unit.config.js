import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: [
            "tests/unit/serializers.test.js",
            "tests/unit/resource-schemas.test.js",
            "tests/unit/study-space.schemas.test.js",
            "tests/unit/health.test.js",
            "tests/unit/cache.test.js",
            "tests/unit/security-middleware.test.js",
        ],
    },
});
