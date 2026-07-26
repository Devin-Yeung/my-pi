import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Pace math uses local hours (sleep window), so pin the zone for
    // deterministic snapshots.
    env: { TZ: "UTC" },
  },
});
