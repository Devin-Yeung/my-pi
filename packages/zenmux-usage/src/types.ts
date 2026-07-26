export type AccountStatus = "healthy" | "monitored" | "abusive" | "suspended" | "banned";

export type PlanTier = "free" | "pro" | "max" | "ultra";

export type Plan = {
  tier: PlanTier;
  amount_usd: number;
  interval: string;
  expires_at: string;
};

export type RollingQuotaWindow = {
  usage_percentage: number;
  resets_at: string | null;
  max_flows: number;
  used_flows: number;
  remaining_flows: number;
  used_value_usd: number;
  max_value_usd: number;
};

export type MonthlyQuotaWindow = {
  max_flows: number;
  max_value_usd: number;
};

export type SubscriptionDetail = {
  plan: Plan;
  currency: string;
  base_usd_per_flow: number;
  effective_usd_per_flow: number;
  account_status: AccountStatus;
  quota_5_hour: RollingQuotaWindow;
  quota_7_day: RollingQuotaWindow;
  quota_monthly: MonthlyQuotaWindow;
};

export type FetchResult =
  | { kind: "ok"; detail: SubscriptionDetail }
  | { kind: "error"; message: string };
