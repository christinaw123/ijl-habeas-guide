import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Scenario tests call the real API route handlers in-process (no dev server), so they read the
// same Supabase project as the site. Needs the same .env as `npm run dev`.
export default defineConfig(({ mode }) => ({
  resolve: {
    alias: {
      "@": root,
      // `server-only` throws outside Next's server bundle; route handlers are server code here.
      "server-only": path.resolve(root, "tests/stubs/server-only.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: loadEnv(mode, process.cwd(), ""),
    testTimeout: 30_000,
  },
}));
