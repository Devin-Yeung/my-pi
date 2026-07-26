import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { greet } from "@my-pi/utils";

/**
 * Minimal demo: registers a custom tool the LLM can call, plus a `/hello`
 * command. Shows registerTool / registerCommand and an internal workspace
 * dependency (@my-pi/utils).
 */
export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: "hello",
    label: "Hello",
    description: "Say hello to someone by name",
    parameters: Type.Object({
      name: Type.String({ description: "Who to greet" }),
    }),
    async execute(_toolCallId, params) {
      return {
        content: [{ type: "text", text: greet(params.name) }],
        details: {},
      };
    },
  });

  pi.registerCommand("hello", {
    description: "Print a greeting",
    handler: async (args, ctx) => {
      ctx.ui.notify(greet(args || "world"), "info");
    },
  });
}
