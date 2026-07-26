import { access } from "node:fs/promises";
import { join } from "node:path";

export type ContextRule = {
  id: string;
  label: string;
  detect: (projectRoot: string) => Promise<boolean>;
  prompt: string;
};

async function pathExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/** devenv: Nix-based dev environments via devenv.nix */
export const devenvRule: ContextRule = {
  id: "devenv",
  label: "devenv",
  async detect(projectRoot) {
    return (
      (await pathExists(join(projectRoot, "devenv.nix"))) ||
      (await pathExists(join(projectRoot, "devenv.yaml")))
    );
  },
  prompt: `This project uses devenv for its development environment.

Do not install binaries into the global environment (for example \`brew install\`, \`npm install -g\`, \`pip install --user\`, or \`cargo install\` outside the shell).

Add required packages to \`devenv.nix\` instead, then reload the environment with \`devenv shell\` or let devenv pick up the change.`,
};

export const contextRules: ContextRule[] = [devenvRule];
