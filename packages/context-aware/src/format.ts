import type { MatchedContext } from "./detect";

export function formatContextPrompt(matches: MatchedContext[]): string {
  if (matches.length === 0) return "";

  const sections = matches.map((match) => `### ${match.label}\n\n${match.prompt.trim()}`);

  return `

## Context-aware guidance

The following instructions were inferred from files in the project root:

${sections.join("\n\n")}
`;
}
