import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { detectContexts } from "./detect";
import { formatContextPrompt } from "./format";

/**
 * Injects system-prompt guidance based on filesystem signals in the project
 * root (for example devenv.nix → prefer devenv packages over global installs).
 */
export default function (pi: ExtensionAPI) {
  pi.on("before_agent_start", async (event) => {
    const projectRoot = event.systemPromptOptions.cwd;
    const matches = await detectContexts(projectRoot);
    const extra = formatContextPrompt(matches);
    if (!extra) return;

    return {
      systemPrompt: event.systemPrompt + extra,
    };
  });
}
