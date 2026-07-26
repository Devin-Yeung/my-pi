import type { ContextRule } from "./rules";
import { contextRules } from "./rules";

export type MatchedContext = {
  id: string;
  label: string;
  prompt: string;
};

export async function detectContexts(
  projectRoot: string,
  rules: ContextRule[] = contextRules,
): Promise<MatchedContext[]> {
  const matches: MatchedContext[] = [];

  for (const rule of rules) {
    if (await rule.detect(projectRoot)) {
      matches.push({
        id: rule.id,
        label: rule.label,
        prompt: rule.prompt,
      });
    }
  }

  return matches;
}
