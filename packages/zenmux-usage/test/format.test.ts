import { describe, expect, it } from "vitest";
import { formatFooterStatus, formatOpsSummary } from "../src/format";
import { windowViews } from "../src/view";
import { markerTheme, NOW, quotaWindow, renderedShape, subscriptionDetail } from "./helpers";

describe("formatFooterStatus", () => {
  it("under pace on both windows", () => {
    const rendered = formatFooterStatus(subscriptionDetail(), markerTheme, NOW);
    expect(renderedShape(rendered)).toMatchSnapshot();
  });

  it("over pace on the 5h window", () => {
    const detail = subscriptionDetail({
      quota_5_hour: quotaWindow({ usage_percentage: 0.9, used_flows: 90, remaining_flows: 10 }),
    });
    expect(renderedShape(formatFooterStatus(detail, markerTheme, NOW))).toMatchSnapshot();
  });

  it("unknown pace when resets_at is null", () => {
    const detail = subscriptionDetail({
      quota_5_hour: quotaWindow({ resets_at: null }),
      quota_7_day: quotaWindow({ resets_at: null }),
    });
    expect(renderedShape(formatFooterStatus(detail, markerTheme, NOW))).toMatchSnapshot();
  });

  it("appends a warning when the account is not healthy", () => {
    const detail = subscriptionDetail({ account_status: "monitored" });
    expect(renderedShape(formatFooterStatus(detail, markerTheme, NOW))).toMatchSnapshot();
  });
});

describe("formatOpsSummary", () => {
  it("healthy account with fractional flows", () => {
    const rendered = formatOpsSummary(subscriptionDetail(), markerTheme, NOW);
    expect(renderedShape(rendered)).toMatchSnapshot();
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
    expect(renderedShape(formatOpsSummary(detail, markerTheme, NOW))).toMatchSnapshot();
  });
});

describe("windowViews", () => {
  it("view model shape", () => {
    expect(windowViews(subscriptionDetail(), NOW)).toMatchSnapshot();
  });
});
