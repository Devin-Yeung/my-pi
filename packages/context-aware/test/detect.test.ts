import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { detectContexts } from "../src/detect";
import { formatContextPrompt } from "../src/format";
import { devenvRule } from "../src/rules";

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "context-aware-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("detectContexts", () => {
  it("matches devenv when devenv.nix exists", async () => {
    const root = await makeTempDir();
    await writeFile(join(root, "devenv.nix"), "{ pkgs, ... }: { packages = []; }\n");

    const matches = await detectContexts(root, [devenvRule]);
    expect(matches).toEqual([
      {
        id: "devenv",
        label: "devenv",
        prompt: devenvRule.prompt,
      },
    ]);
  });

  it("matches devenv when devenv.yaml exists", async () => {
    const root = await makeTempDir();
    await writeFile(
      join(root, "devenv.yaml"),
      "inputs:\n  devenv:\n    url: github:cachix/devenv\n",
    );

    const matches = await detectContexts(root, [devenvRule]);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.id).toBe("devenv");
  });

  it("returns no matches for an empty project root", async () => {
    const root = await makeTempDir();
    const matches = await detectContexts(root, [devenvRule]);
    expect(matches).toEqual([]);
  });
});

describe("formatContextPrompt", () => {
  it("returns an empty string when nothing matched", () => {
    expect(formatContextPrompt([])).toBe("");
  });

  it("wraps matched contexts in a guidance section", () => {
    const rendered = formatContextPrompt([
      {
        id: "devenv",
        label: "devenv",
        prompt: "Use devenv.nix for packages.",
      },
    ]);

    expect(rendered).toContain("## Context-aware guidance");
    expect(rendered).toContain("### devenv");
    expect(rendered).toContain("Use devenv.nix for packages.");
  });
});
