import type { Theme } from "@earendil-works/pi-coding-agent";
import type { RollingQuotaWindow, SubscriptionDetail } from "./types";

export const FIVE_HOUR_MS = 5 * 60 * 60 * 1000;
export const SEVEN_DAY_MS = 7 * 24 * 60 * 60 * 1000;

/** Local hour range [start, end) treated as unavailable for 7-day expected pace. */
export const SLEEP_START_HOUR = 0;
export const SLEEP_END_HOUR = 8;

export function usagePercent(usagePercentage: number): number {
  return Math.round(usagePercentage * 100);
}

function isSleepHour(hour: number): boolean {
  if (SLEEP_START_HOUR < SLEEP_END_HOUR) {
    return hour >= SLEEP_START_HOUR && hour < SLEEP_END_HOUR;
  }
  // Wrap past midnight, e.g. 23–7
  return hour >= SLEEP_START_HOUR || hour < SLEEP_END_HOUR;
}

/** Milliseconds of non-sleep local time in [startMs, endMs). */
export function wakingMsBetween(startMs: number, endMs: number): number {
  if (endMs <= startMs) return 0;
  let waking = 0;
  let cursor = startMs;
  while (cursor < endMs) {
    const date = new Date(cursor);
    const hour = date.getHours();
    const nextHourMs = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hour + 1,
      0,
      0,
      0,
    ).getTime();
    const sliceEnd = Math.min(endMs, nextHourMs);
    if (!isSleepHour(hour)) {
      waking += sliceEnd - cursor;
    }
    cursor = sliceEnd;
  }
  return waking;
}

export type ExpectedProgressOptions = {
  /** When true, exclude local sleep hours from elapsed/total (7-day windows). */
  excludeSleep: boolean;
};

/**
 * Expected Usage Percentage (0–100) for a linear burn to 100% by resets_at.
 * Null when resets_at is missing or unparseable.
 */
export function expectedUsagePercent(
  resetsAt: string | null,
  windowMs: number,
  nowMs: number = Date.now(),
  options: ExpectedProgressOptions = { excludeSleep: false },
): number | null {
  if (resetsAt === null) return null;
  const resetMs = Date.parse(resetsAt);
  if (!Number.isFinite(resetMs) || windowMs <= 0) return null;

  const startMs = resetMs - windowMs;
  const clampedNow = Math.min(Math.max(nowMs, startMs), resetMs);

  if (options.excludeSleep) {
    const totalWaking = wakingMsBetween(startMs, resetMs);
    if (totalWaking <= 0) return 0;
    const elapsedWaking = wakingMsBetween(startMs, clampedNow);
    return Math.round((elapsedWaking / totalWaking) * 100);
  }

  const elapsedMs = clampedNow - startMs;
  return Math.round((elapsedMs / windowMs) * 100);
}

/** `used%/expected%/100%`, or just `used%` when expected is unknown. */
export function formatUsageAgainstExpected(used: number, expected: number | null): string {
  if (expected === null) return `${used}%`;
  return `${used}%/${expected}%/100%`;
}

/**
 * Pace Mark with only the used% pace-colored; the rest stays theme text
 * so ANSI `\x1b[39m` resets do not leak terminal-default into the notify body.
 * Under pace → success; over pace → error; unknown/on-pace → dim.
 */
export function colorPaceMark(
  theme: Theme,
  used: number,
  expected: number | null,
): string {
  const usedText = `${used}%`;
  const usedColored =
    expected === null || used === expected
      ? theme.fg("dim", usedText)
      : used < expected
        ? theme.fg("success", usedText)
        : theme.fg("error", usedText);
  if (expected === null) return usedColored;
  return `${usedColored}${theme.fg("text", `/${expected}%/100%`)}`;
}

function formatWindowFooter(
  theme: Theme,
  label: string,
  window: RollingQuotaWindow,
  windowMs: number,
  nowMs: number,
  excludeSleep: boolean,
): string {
  const used = usagePercent(window.usage_percentage);
  const expected = expectedUsagePercent(window.resets_at, windowMs, nowMs, { excludeSleep });
  return `${theme.fg("text", `${label} `)}${colorPaceMark(theme, used, expected)}`;
}

export function formatFooterStatus(
  detail: SubscriptionDetail,
  theme: Theme,
  nowMs: number = Date.now(),
): string {
  const sep = theme.fg("dim", " · ");
  let text = [
    formatWindowFooter(theme, "5h", detail.quota_5_hour, FIVE_HOUR_MS, nowMs, false),
    formatWindowFooter(theme, "7d", detail.quota_7_day, SEVEN_DAY_MS, nowMs, true),
  ].join(sep);
  if (detail.account_status !== "healthy") {
    text += theme.fg("warning", ` · ${detail.account_status}`);
  }
  return text;
}

function formatFlows(value: number): string {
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

function visibleWidth(text: string): number {
  return text.replace(new RegExp(`${String.fromCharCode(0x1b)}\\[[0-9;]*m`, "g"), "").length;
}

function padVisible(text: string, width: number): string {
  return text + " ".repeat(Math.max(0, width - visibleWidth(text)));
}

/** Pad with theme text spaces so column gaps do not inherit terminal default after ANSI reset. */
function padVisibleTheme(theme: Theme, text: string, width: number): string {
  const pad = Math.max(0, width - visibleWidth(text));
  return pad === 0 ? text : `${text}${theme.fg("text", " ".repeat(pad))}`;
}

type QuotaTableRow = {
  window: string;
  flows: string;
  left: string;
  pacePlain: string;
  paceColored: string;
  resetsIn: string;
};

function buildQuotaTableRow(
  theme: Theme,
  label: string,
  window: RollingQuotaWindow,
  windowMs: number,
  nowMs: number,
  excludeSleep: boolean,
): QuotaTableRow {
  const used = usagePercent(window.usage_percentage);
  const expected = expectedUsagePercent(window.resets_at, windowMs, nowMs, { excludeSleep });
  const pacePlain = formatUsageAgainstExpected(used, expected);
  return {
    window: label,
    flows: `${formatFlows(window.used_flows)} / ${formatFlows(window.max_flows)}`,
    left: formatFlows(window.remaining_flows),
    pacePlain,
    paceColored: colorPaceMark(theme, used, expected),
    resetsIn: formatTimeUntilReset(window.resets_at, nowMs),
  };
}

function formatQuotaTable(theme: Theme, detail: SubscriptionDetail, nowMs: number): string {
  const rows = [
    buildQuotaTableRow(theme, "5h", detail.quota_5_hour, FIVE_HOUR_MS, nowMs, false),
    buildQuotaTableRow(theme, "7d", detail.quota_7_day, SEVEN_DAY_MS, nowMs, true),
  ];

  const colWindow = Math.max(6, ...rows.map((row) => row.window.length));
  const colFlows = Math.max(5, ...rows.map((row) => row.flows.length));
  const colLeft = Math.max(4, ...rows.map((row) => row.left.length));
  const colPace = Math.max(4, ...rows.map((row) => row.pacePlain.length));
  const colReset = Math.max(9, ...rows.map((row) => row.resetsIn.length));

  const header = theme.fg(
    "dim",
    [
      padVisible("window", colWindow),
      padVisible("flows", colFlows),
      padVisible("left", colLeft),
      padVisible("pace", colPace),
      padVisible("resets in", colReset),
    ].join("  "),
  );

  const gap = theme.fg("text", "  ");
  const body = rows.map((row) => {
    const cells = [
      theme.fg("text", padVisible(row.window, colWindow)),
      theme.fg("text", padVisible(row.flows, colFlows)),
      theme.fg("text", padVisible(row.left, colLeft)),
      padVisibleTheme(theme, row.paceColored, colPace),
      theme.fg("text", padVisible(row.resetsIn, colReset)),
    ];
    return cells.join(gap);
  });

  return [header, ...body].join("\n");
}

export function formatOpsSummary(
  detail: SubscriptionDetail,
  theme: Theme,
  nowMs: number = Date.now(),
): string {
  const overview = theme.fg(
    "text",
    `plan: ${detail.plan.tier} · status: ${detail.account_status} · monthly: max ${formatFlows(detail.quota_monthly.max_flows)} flows`,
  );
  return `${overview}\n\n${formatQuotaTable(theme, detail, nowMs)}`;
}
