import { describe, expect, it } from "vitest";
import { formatFooterStatus, formatOpsSummary } from "../src/format";
import { windowViews } from "../src/view";
import { markerTheme, NOW, quotaWindow, renderedShape, subscriptionDetail } from "./helpers";

function expectRenderedShape(rendered: string): void {
  const { layout, colors } = renderedShape(rendered);
  // Trim trailing pad so Vitest keeps layout as an unquoted multiline string.
  expect(layout.replace(/[ \t]+$/gm, "")).toMatchSnapshot("layout");
  expect(colors).toMatchSnapshot("colors");
}

describe("formatFooterStatus", () => {
  it("under pace on both windows", () => {
    expectRenderedShape(formatFooterStatus(subscriptionDetail(), markerTheme, NOW));
  });

  it("over pace on the 5h window", () => {
    const detail = subscriptionDetail({
      quota_5_hour: quotaWindow({ usage_percentage: 0.9, used_flows: 90, remaining_flows: 10 }),
    });
    expectRenderedShape(formatFooterStatus(detail, markerTheme, NOW));
  });

  it("unknown pace when resets_at is null", () => {
    const detail = subscriptionDetail({
      quota_5_hour: quotaWindow({ resets_at: null }),
      quota_7_day: quotaWindow({ resets_at: null }),
    });
    expectRenderedShape(formatFooterStatus(detail, markerTheme, NOW));
  });

  it("appends a warning when the account is not healthy", () => {
    const detail = subscriptionDetail({ account_status: "monitored" });
    expectRenderedShape(formatFooterStatus(detail, markerTheme, NOW));
  });
});

describe("formatOpsSummary", () => {
  it("healthy account with fractional flows", () => {
    expectRenderedShape(formatOpsSummary(subscriptionDetail(), markerTheme, NOW));
  });

  it("unstarted windows and a banned account", () => {
    const detail = subscriptionDetail({
      account_status: "banned",
      quota_5_hour: quotaWindow({
        usage_percentage: 0,
        resets_at: null,
        used_flows: 0,
        remaining_flows: 100,
      }),
      quota_7_day: quotaWindow({
        usage_percentage: 0,
        resets_at: null,
        used_flows: 0,
        remaining_flows: 1000,
      }),
    });
    expectRenderedShape(formatOpsSummary(detail, markerTheme, NOW));
  });
});

describe("windowViews", () => {
  it("view model shape", () => {
    expect(windowViews(subscriptionDetail(), NOW)).toMatchSnapshot();
  });
});
