import type {
  AccountStatus,
  FetchResult,
  MonthlyQuotaWindow,
  Plan,
  PlanTier,
  RollingQuotaWindow,
  SubscriptionDetail,
} from "./types";

const ENDPOINT = "https://zenmux.ai/api/v1/management/subscription/detail";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPlanTier(value: unknown): value is PlanTier {
  switch (value) {
    case "free":
    case "pro":
    case "max":
    case "ultra":
      return true;
    default:
      return false;
  }
}

function isAccountStatus(value: unknown): value is AccountStatus {
  switch (value) {
    case "healthy":
    case "monitored":
    case "abusive":
    case "suspended":
    case "banned":
      return true;
    default:
      return false;
  }
}

function parsePlan(value: unknown): Plan | undefined {
  if (!isRecord(value)) return undefined;
  if (!isPlanTier(value.tier)) return undefined;
  if (!isFiniteNumber(value.amount_usd)) return undefined;
  if (typeof value.interval !== "string") return undefined;
  if (typeof value.expires_at !== "string") return undefined;
  return {
    tier: value.tier,
    amount_usd: value.amount_usd,
    interval: value.interval,
    expires_at: value.expires_at,
  };
}

function parseRollingQuota(value: unknown): RollingQuotaWindow | undefined {
  if (!isRecord(value)) return undefined;
  if (!isFiniteNumber(value.usage_percentage)) return undefined;
  if (!(typeof value.resets_at === "string" || value.resets_at === null)) return undefined;
  if (!isFiniteNumber(value.max_flows)) return undefined;
  if (!isFiniteNumber(value.used_flows)) return undefined;
  if (!isFiniteNumber(value.remaining_flows)) return undefined;
  if (!isFiniteNumber(value.used_value_usd)) return undefined;
  if (!isFiniteNumber(value.max_value_usd)) return undefined;
  return {
    usage_percentage: value.usage_percentage,
    resets_at: value.resets_at,
    max_flows: value.max_flows,
    used_flows: value.used_flows,
    remaining_flows: value.remaining_flows,
    used_value_usd: value.used_value_usd,
    max_value_usd: value.max_value_usd,
  };
}

function parseMonthlyQuota(value: unknown): MonthlyQuotaWindow | undefined {
  if (!isRecord(value)) return undefined;
  if (!isFiniteNumber(value.max_flows)) return undefined;
  if (!isFiniteNumber(value.max_value_usd)) return undefined;
  return {
    max_flows: value.max_flows,
    max_value_usd: value.max_value_usd,
  };
}

function parseSubscriptionDetail(value: unknown): SubscriptionDetail | undefined {
  if (!isRecord(value)) return undefined;
  const plan = parsePlan(value.plan);
  const quota_5_hour = parseRollingQuota(value.quota_5_hour);
  const quota_7_day = parseRollingQuota(value.quota_7_day);
  const quota_monthly = parseMonthlyQuota(value.quota_monthly);
  if (!plan || !quota_5_hour || !quota_7_day || !quota_monthly) return undefined;
  if (typeof value.currency !== "string") return undefined;
  if (!isFiniteNumber(value.base_usd_per_flow)) return undefined;
  if (!isFiniteNumber(value.effective_usd_per_flow)) return undefined;
  if (!isAccountStatus(value.account_status)) return undefined;
  return {
    plan,
    currency: value.currency,
    base_usd_per_flow: value.base_usd_per_flow,
    effective_usd_per_flow: value.effective_usd_per_flow,
    account_status: value.account_status,
    quota_5_hour,
    quota_7_day,
    quota_monthly,
  };
}

export async function fetchSubscriptionDetail(apiKey: string): Promise<FetchResult> {
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { kind: "error", message: `ZenMux request failed: ${message}` };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return {
      kind: "error",
      message: `ZenMux returned non-JSON (HTTP ${response.status})`,
    };
  }

  if (!response.ok) {
    const detail =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : isRecord(body) && typeof body.error === "string"
          ? body.error
          : JSON.stringify(body);
    return {
      kind: "error",
      message: `ZenMux HTTP ${response.status}: ${detail}`,
    };
  }

  if (!isRecord(body) || body.success !== true) {
    return { kind: "error", message: "ZenMux response missing success:true" };
  }

  const detail = parseSubscriptionDetail(body.data);
  if (!detail) {
    return { kind: "error", message: "ZenMux response data failed validation" };
  }

  return { kind: "ok", detail };
}
