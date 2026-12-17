import { loadTestEnv } from "./testEnv.js";

// Runs in every test worker before the test file's own imports, so config/env.js sees a valid test
// environment (and a throwaway-database URL) when src/ is first loaded.
loadTestEnv();
