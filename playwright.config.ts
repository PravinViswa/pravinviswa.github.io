import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  workers: 2,
  use: { baseURL: process.env.E2E_URL ?? "http://localhost:8080", viewport: { width: 1280, height: 800 } },
});
