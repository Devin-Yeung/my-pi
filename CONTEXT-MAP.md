# Context Map

## Contexts

- [Context-Aware](./packages/context-aware/CONTEXT.md) — injects system-prompt guidance from filesystem signals in the project root
- [ZenMux Usage](./packages/zenmux-usage/CONTEXT.md) — surfaces ZenMux subscription quota usage inside pi

## Relationships

- **Context-Aware → Project Root**: reads files in `systemPromptOptions.cwd`; does not modify the filesystem
- **ZenMux Usage → ZenMux Platform API**: reads Subscription Detail via the Management API; does not mutate billing state
