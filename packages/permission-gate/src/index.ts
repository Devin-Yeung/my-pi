import {
  isToolCallEventType,
  type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";

/**
 * Asks for confirmation before running dangerous bash commands.
 * Demonstrates the `tool_call` event, which can block a tool before it runs.
 */
export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event, ctx) => {
    if (!isToolCallEventType("bash", event)) return;

    const command = event.input.command ?? "";
    const dangerous = /\brm\s+-rf?\b/.test(command) || /\bsudo\b/.test(command);
    if (!dangerous) return;

    const ok = await ctx.ui.confirm("Dangerous command", `Allow?\n\n$ ${command}`);
    if (!ok) return { block: true, reason: "Blocked by permission-gate" };
  });
}
