import { describe, expect, it } from "vitest";
import { expectedUsagePercent, usagePercent, wakingMsBetween } from "../src/pace";
import { formatTimeUntilReset } from "../src/view";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// All times UTC; TZ is pinned to UTC in vitest.config.ts.
const MIDNIGHT = Date.parse("2025-06-15T00:00:00Z");
const NOON = Date.parse("2025-06-15T12:00:00Z");

describe("usagePercent", () => {
  it("rounds the 0–1 fraction to a percent", () => {
    expect(usagePercent(0.126)).toBe(13);
    expect(usagePercent(0)).toBe(0);
    expect(usagePercent(1)).toBe(100);
  });
});

describe("wakingMsBetween", () => {
  it("is zero for empty ranges", () => {
    expect(wakingMsBetween(NOON, NOON)).toBe(0);
    expect(wakingMsBetween(NOON, MIDNIGHT)).toBe(0);
  });

  it("excludes the 0–8 sleep block over a full local day", () => {
    expect(wakingMsBetween(MIDNIGHT, MIDNIGHT + DAY)).toBe(16 * HOUR);
  });

  it("counts nothing inside the sleep block", () => {
    expect(wakingMsBetween(MIDNIGHT, MIDNIGHT + 8 * HOUR)).toBe(0);
  });

  it("counts partial hours outside the sleep block", () => {
    expect(wakingMsBetween(NOON, NOON + 90 * 60 * 1000)).toBe(90 * 60 * 1000);
  });
});

describe("expectedUsagePercent", () => {
  it("is null when resets_at is missing or unparseable", () => {
    expect(expectedUsagePercent(null, DAY, NOON)).toBeNull();
    expect(expectedUsagePercent("not-a-date", DAY, NOON)).toBeNull();
  });

  it("clamps to 0 before the window starts and 100 after reset", () => {
    const resetsAt = "2025-06-16T00:00:00Z";
    expect(expectedUsagePercent(resetsAt, DAY, MIDNIGHT - HOUR)).toBe(0);
    expect(expectedUsagePercent(resetsAt, DAY, MIDNIGHT + DAY + HOUR)).toBe(100);
  });

  it("follows calendar time by default", () => {
    const resetsAt = "2025-06-16T00:00:00Z";
    expect(expectedUsagePercent(resetsAt, DAY, NOON)).toBe(50);
  });

  it("follows waking time when excluding sleep", () => {
    const resetsAt = "2025-06-16T00:00:00Z";
    // By noon: 4 waking hours elapsed (8–12) out of 16 waking hours in the window.
    expect(expectedUsagePercent(resetsAt, DAY, NOON, { excludeSleep: true })).toBe(25);
  });
});

describe("formatTimeUntilReset", () => {
  it("handles missing, unparseable, and past resets", () => {
    expect(formatTimeUntilReset(null, NOON)).toBe("not started");
    expect(formatTimeUntilReset("not-a-date", NOON)).toBe("unknown");
    expect(formatTimeUntilReset("2025-06-15T11:00:00Z", NOON)).toBe("due");
  });

  it("picks the largest two units", () => {
    expect(formatTimeUntilReset("2025-06-16T16:00:00Z", NOON)).toBe("1d 4h");
    expect(formatTimeUntilReset("2025-06-17T12:00:00Z", NOON)).toBe("2d");
    expect(formatTimeUntilReset("2025-06-15T15:45:00Z", NOON)).toBe("3h 45m");
    expect(formatTimeUntilReset("2025-06-15T15:00:00Z", NOON)).toBe("3h");
    expect(formatTimeUntilReset("2025-06-15T12:12:00Z", NOON)).toBe("12m");
  });
});
