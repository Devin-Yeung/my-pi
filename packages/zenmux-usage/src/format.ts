import type { SubscriptionDetail } from "./types";

export function usagePercent(usagePercentage: number): number {
  return Math.round(usagePercentage * 100);
}

export function formatFooterStatus(detail: SubscriptionDetail): string {
  const fiveHour = usagePercent(detail.quota_5_hour.usage_percentage);
  const sevenDay = usagePercent(detail.quota_7_day.usage_percentage);
  let text = `5h ${fiveHour}% · 7d ${sevenDay}%`;
  if (detail.account_status !== "healthy") {
    text += ` · ${detail.account_status}`;
  }
  return text;
}

function formatFlows(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function formatReset(resetsAt: string | null): string {
  return resetsAt ?? "not started";
}

export function formatOpsSummary(detail: SubscriptionDetail): string {
  const five = detail.quota_5_hour;
  const seven = detail.quota_7_day;
  const monthly = detail.quota_monthly;
  return [
    `plan: ${detail.plan.tier}`,
    `status: ${detail.account_status}`,
    `5h: ${formatFlows(five.used_flows)} / ${formatFlows(five.max_flows)} flows (${formatFlows(five.remaining_flows)} left), ${usagePercent(five.usage_percentage)}%, resets ${formatReset(five.resets_at)}`,
    `7d: ${formatFlows(seven.used_flows)} / ${formatFlows(seven.max_flows)} flows (${formatFlows(seven.remaining_flows)} left), ${usagePercent(seven.usage_percentage)}%, resets ${formatReset(seven.resets_at)}`,
    `monthly: max ${formatFlows(monthly.max_flows)} flows`,
  ].join("\n");
}
