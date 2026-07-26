import { Schema } from "effect";

export const AccountStatus = Schema.Literal(
  "healthy",
  "monitored",
  "abusive",
  "suspended",
  "banned",
);
export type AccountStatus = typeof AccountStatus.Type;

export const PlanTier = Schema.Literal("free", "pro", "max", "ultra");
export type PlanTier = typeof PlanTier.Type;

export const Plan = Schema.Struct({
  tier: PlanTier,
  amount_usd: Schema.Finite,
  interval: Schema.String,
  expires_at: Schema.String,
});
export type Plan = typeof Plan.Type;

export const RollingQuotaWindow = Schema.Struct({
  usage_percentage: Schema.Finite,
  resets_at: Schema.NullOr(Schema.String),
  max_flows: Schema.Finite,
  used_flows: Schema.Finite,
  remaining_flows: Schema.Finite,
  used_value_usd: Schema.Finite,
  max_value_usd: Schema.Finite,
});
export type RollingQuotaWindow = typeof RollingQuotaWindow.Type;

export const MonthlyQuotaWindow = Schema.Struct({
  max_flows: Schema.Finite,
  max_value_usd: Schema.Finite,
});
export type MonthlyQuotaWindow = typeof MonthlyQuotaWindow.Type;

export const SubscriptionDetail = Schema.Struct({
  plan: Plan,
  currency: Schema.String,
  base_usd_per_flow: Schema.Finite,
  effective_usd_per_flow: Schema.Finite,
  account_status: AccountStatus,
  quota_5_hour: RollingQuotaWindow,
  quota_7_day: RollingQuotaWindow,
  quota_monthly: MonthlyQuotaWindow,
});
export type SubscriptionDetail = typeof SubscriptionDetail.Type;

/** Successful management API envelope. */
export const SubscriptionDetailOkResponse = Schema.Struct({
  success: Schema.Literal(true),
  data: SubscriptionDetail,
});

export type FetchResult =
  | { kind: "ok"; detail: SubscriptionDetail }
  | { kind: "error"; message: string };
