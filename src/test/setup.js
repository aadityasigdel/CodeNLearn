import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

URL.createObjectURL = () => "blob:vitest-test";
URL.revokeObjectURL = () => {};

afterEach(() => {
    cleanup();
    if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.clear();
    }
});
