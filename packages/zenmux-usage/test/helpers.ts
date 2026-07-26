import type { Theme } from "@earendil-works/pi-coding-agent";
import type { RollingQuotaWindow, SubscriptionDetail } from "../src/types";

/** Theme stub that renders colors as readable markers, e.g. `<success>12%</success>`. */
export const markerTheme = {
  fg: (color: string, text: string) => `<${color}>${text}</${color}>`,
} as unknown as Theme;

/** Fixed "now": 2025-06-15 12:00 UTC (TZ is pinned to UTC in vitest.config.ts). */
export const NOW = Date.parse("2025-06-15T12:00:00Z");

export function quotaWindow(overrides: Partial<RollingQuotaWindow> = {}): RollingQuotaWindow {
  return {
    usage_percentage: 0.12,
    resets_at: "2025-06-15T15:00:00Z",
    max_flows: 100,
    used_flows: 12,
    remaining_flows: 88,
    used_value_usd: 1.2,
    max_value_usd: 10,
    ...overrides,
  };
}

export function subscriptionDetail(
  overrides: Partial<SubscriptionDetail> = {},
): SubscriptionDetail {
  return {
    plan: { tier: "pro", amount_usd: 20, interval: "month", expires_at: "2025-07-01T00:00:00Z" },
    currency: "USD",
    base_usd_per_flow: 0.01,
    effective_usd_per_flow: 0.01,
    account_status: "healthy",
    quota_5_hour: quotaWindow(),
    quota_7_day: quotaWindow({
      usage_percentage: 0.34,
      resets_at: "2025-06-18T14:00:00Z",
      max_flows: 1000,
      used_flows: 340.25,
      remaining_flows: 659.75,
    }),
    quota_monthly: { max_flows: 5000, max_value_usd: 50 },
    ...overrides,
  };
}
