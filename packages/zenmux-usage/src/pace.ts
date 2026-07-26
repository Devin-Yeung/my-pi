/**
 * Pure pace math: how far a rolling quota window *should* be burned by now.
 * No theme, no strings — numbers in, numbers out.
 */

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
