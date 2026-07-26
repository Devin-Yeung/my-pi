# Context-Aware

Injects system-prompt guidance based on filesystem signals in the project root.

## Language

**Context Rule**:
A detector plus prompt pair. The detector inspects the project root for known files or directories; when it matches, its prompt is appended to the system message for that turn.
_Avoid_: skill, hook, trigger

**Matched Context**:
A Context Rule that fired for the current project root. Multiple rules can match in one turn.
_Avoid_: active rule, detected signal

**Project Root**:
The working directory pi reports in `systemPromptOptions.cwd`. Rules scan this directory only, not parent paths.
_Avoid_: repo root (when cwd differs), workspace root

**Context-Aware Guidance**:
The markdown section appended to the system prompt when one or more Context Rules match.
_Avoid_: dynamic prompt, injected instructions

## Current rules

| Rule | Detects | Guidance |
|------|---------|----------|
| devenv | `devenv.nix` or `devenv.yaml` in project root | Add packages to `devenv.nix`; do not install binaries globally |
