/**
 * View model: turns a SubscriptionDetail into plain, theme-free display data.
 * This is where the *shape* of what we show lives; rendering (color, column
 * layout) is format.ts's job.
 */
import type { RollingQuotaWindow, SubscriptionDetail } from "./types";
import { expectedUsagePercent, FIVE_HOUR_MS, SEVEN_DAY_MS, usagePercent } from "./pace";

export function formatFlows(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/** Relative time until reset, e.g. `1d 16h`, `3h 45m`, `12m`. */
export function formatTimeUntilReset(resetsAt: string | null, nowMs: number = Date.now()): string {
  if (resetsAt === null) return "not started";
  const resetMs = Date.parse(resetsAt);
  if (!Number.isFinite(resetMs)) return "unknown";

  const remainingMs = resetMs - nowMs;
  if (remainingMs <= 0) return "due";

  const totalMinutes = Math.floor(remainingMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

/** `used%/expected%/100%`, or just `used%` when expected is unknown. */
export function formatPaceMark(used: number, expected: number | null): string {
  if (expected === null) return `${used}%`;
  return `${used}%/${expected}%/100%`;
}

/** One rolling quota window, ready for display. All strings are uncolored. */
export type WindowView = {
  label: string;
  /** Actual Usage Percentage, 0–100. */
  used: number;
  /** Expected Usage for a linear burn, 0–100; null when resets_at is unknown. */
  expected: number | null;
  /** `used / max` flows. */
  flows: string;
  /** Remaining flows. */
  left: string;
  /** Pace Mark, e.g. `12%/40%/100%`. */
  pace: string;
  /** Relative time until reset, e.g. `3h 12m`. */
  resetsIn: string;
};

type WindowSpec = {
  label: string;
  pick: (detail: SubscriptionDetail) => RollingQuotaWindow;
  windowMs: number;
  excludeSleep: boolean;
};

const WINDOW_SPECS: readonly WindowSpec[] = [
  { label: "5h", pick: (d) => d.quota_5_hour, windowMs: FIVE_HOUR_MS, excludeSleep: false },
  { label: "7d", pick: (d) => d.quota_7_day, windowMs: SEVEN_DAY_MS, excludeSleep: true },
];

function windowView(spec: WindowSpec, detail: SubscriptionDetail, nowMs: number): WindowView {
  const window = spec.pick(detail);
  const used = usagePercent(window.usage_percentage);
  const expected = expectedUsagePercent(window.resets_at, spec.windowMs, nowMs, {
    excludeSleep: spec.excludeSleep,
  });
  return {
    label: spec.label,
    used,
    expected,
    flows: `${formatFlows(window.used_flows)} / ${formatFlows(window.max_flows)}`,
    left: formatFlows(window.remaining_flows),
    pace: formatPaceMark(used, expected),
    resetsIn: formatTimeUntilReset(window.resets_at, nowMs),
  };
}

export function windowViews(detail: SubscriptionDetail, nowMs: number = Date.now()): WindowView[] {
  return WINDOW_SPECS.map((spec) => windowView(spec, detail, nowMs));
}

/** One-line plan/status overview, e.g. `plan: pro · status: healthy · monthly: max 500 flows`. */
export function overviewLine(detail: SubscriptionDetail): string {
  return `plan: ${detail.plan.tier} · status: ${detail.account_status} · monthly: max ${formatFlows(detail.quota_monthly.max_flows)} flows`;
}
