import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { fetchSubscriptionDetail } from "./api";
import { formatFooterStatus, formatOpsSummary } from "./format";
import type { SubscriptionDetail } from "./types";

const STATUS_KEY = "zenmux-usage";

/**
 * Shows ZenMux Subscription Detail in the footer and via /zenmux-usage.
 * Silent when ZENMUX_MANAGEMENT_API_KEY is unset.
 */
export default function (pi: ExtensionAPI) {
  const rawKey = process.env.ZENMUX_MANAGEMENT_API_KEY;
  if (!rawKey?.trim()) return;
  const apiKey = rawKey.trim();

  let lastDetail: SubscriptionDetail | undefined;
  let fetchGeneration = 0;

  function renderFooter(ctx: ExtensionContext) {
    if (!lastDetail) return;
    const theme = ctx.ui.theme;
    const text = formatFooterStatus(lastDetail);
    const colored =
      lastDetail.account_status === "healthy" ? theme.fg("dim", text) : theme.fg("warning", text);
    ctx.ui.setStatus(STATUS_KEY, colored);
  }

  async function refresh(ctx: ExtensionContext): Promise<void> {
    const generation = ++fetchGeneration;
    const result = await fetchSubscriptionDetail(apiKey);
    if (generation !== fetchGeneration) return;
    if (result.kind === "ok") {
      lastDetail = result.detail;
      renderFooter(ctx);
    }
  }

  pi.on("session_start", async (_event, ctx) => {
    await refresh(ctx);
  });

  pi.on("turn_end", async (_event, ctx) => {
    await refresh(ctx);
  });

  pi.registerCommand("zenmux-usage", {
    description: "Show ZenMux subscription quota usage",
    handler: async (_args, ctx) => {
      ++fetchGeneration;
      const result = await fetchSubscriptionDetail(apiKey);
      if (result.kind === "ok") {
        lastDetail = result.detail;
        renderFooter(ctx);
        ctx.ui.notify(formatOpsSummary(result.detail), "info");
        return;
      }

      if (lastDetail) {
        ctx.ui.notify(
          `${result.message}\n\nShowing last successful snapshot:\n${formatOpsSummary(lastDetail)}`,
          "warning",
        );
        return;
      }

      ctx.ui.notify(result.message, "error");
    },
  });
}
