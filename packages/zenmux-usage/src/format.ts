/**
 * Rendering layer: applies the pi theme and column layout to the view model
 * from view.ts. Column widths/alignment are delegated to cli-table3, which
 * measures ANSI-colored cells by their visible width.
 */
import Table from "cli-table3";
import type { Theme } from "@earendil-works/pi-coding-agent";
import type { SubscriptionDetail } from "./types";
import { overviewLine, windowViews, type WindowView } from "./view";

/**
 * Pace Mark with only the used% pace-colored; the rest stays theme text
 * so ANSI `\x1b[39m` resets do not leak terminal-default into the notify body.
 * Under pace → success; over pace → error; unknown/on-pace → dim.
 */
export function colorPaceMark(theme: Theme, used: number, expected: number | null): string {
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

export function formatFooterStatus(
  detail: SubscriptionDetail,
  theme: Theme,
  nowMs: number = Date.now(),
): string {
  const sep = theme.fg("dim", " · ");
  let text = windowViews(detail, nowMs)
    .map(
      (view) =>
        `${theme.fg("text", `${view.label} `)}${colorPaceMark(theme, view.used, view.expected)}`,
    )
    .join(sep);
  if (detail.account_status !== "healthy") {
    text += theme.fg("warning", ` · ${detail.account_status}`);
  }
  return text;
}

/** Borderless, padded-two-space layout matching the previous hand-rolled table. */
const TABLE_OPTIONS: Table.TableConstructorOptions = {
  style: { "padding-left": 0, "padding-right": 0, head: [], border: [], compact: true },
  chars: {
    top: "",
    "top-mid": "",
    "top-left": "",
    "top-right": "",
    bottom: "",
    "bottom-mid": "",
    "bottom-left": "",
    "bottom-right": "",
    left: "",
    "left-mid": "",
    mid: "",
    "mid-mid": "",
    right: "",
    "right-mid": "",
    middle: "  ",
  },
};

const TABLE_HEADER = ["window", "flows", "left", "pace", "resets in"];

function quotaTable(theme: Theme, views: WindowView[]): string {
  const table = new Table(TABLE_OPTIONS);
  // Color each cell, not each line: the pace cell ends with an ANSI fg reset,
  // and any theme color must be re-applied after it rather than assumed to
  // survive across the whole row.
  table.push(TABLE_HEADER.map((header) => theme.fg("dim", header)));
  for (const view of views) {
    table.push([
      theme.fg("text", view.label),
      theme.fg("text", view.flows),
      theme.fg("text", view.left),
      colorPaceMark(theme, view.used, view.expected),
      theme.fg("text", view.resetsIn),
    ]);
  }
  return table.toString();
}

export function formatOpsSummary(
  detail: SubscriptionDetail,
  theme: Theme,
  nowMs: number = Date.now(),
): string {
  return `${theme.fg("text", overviewLine(detail))}\n\n${quotaTable(theme, windowViews(detail, nowMs))}`;
}
