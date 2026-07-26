# ZenMux Usage

Surfaces the current ZenMux subscription's quota usage inside pi when a Management API Key is available.

## Language

**Subscription Detail**:
A point-in-time snapshot of the current ZenMux account's plan, account status, Flow rates, and quota windows, returned by the management subscription-detail endpoint.
_Avoid_: billing summary, account info, usage report

**Flow**:
ZenMux's billed usage unit. Quotas are measured in Flows (and their USD equivalent).
_Avoid_: token, credit, request

**Quota Window**:
A usage cap over a time span that ZenMux enforces. Three windows exist: the 5-hour rolling window, the 7-day rolling window, and the monthly billing-cycle cap. Hitting any one rate-limits further requests.
_Avoid_: limit, budget, allowance

**Usage Percentage**:
The fraction of a rolling Quota Window already consumed, in the range 0–1. Available for the 5-hour and 7-day windows only; the monthly window exposes caps without live usage.
_Avoid_: utilization, progress, remaining ratio

**Expected Usage**:
The Usage Percentage a linear burn would have reached by now on the way to 100% at `resets_at`. For the 5-hour window this follows calendar time. For the 7-day window it follows waking time only (local hours outside an 8-hour daily sleep block), because quota cannot be spent while asleep.
_Avoid_: target usage, ideal usage, pace mark

**Pace Mark**:
The triple `used%/expected%/100%` shown for a rolling window: actual Usage Percentage, Expected Usage, and the full-window ceiling.
_Avoid_: pace offset, slow/fast delta

**Account Status**:
ZenMux's health label for the account: healthy, monitored, abusive, suspended, or banned.
_Avoid_: account state, health, ban status

**Management API Key**:
A ZenMux console key accepted by management endpoints. Distinct from a standard API key used for model inference.
_Avoid_: API key, ZenMux key (unqualified)
