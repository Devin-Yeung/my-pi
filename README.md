# my-pi

Monorepo of [pi](https://pi.dev) agent extensions. Each folder under `packages/`
is an independent extension; `shared/` holds internal libraries reused across
extensions.

## Layout

```
my-pi/
├── package.json          # root: a pi package whose extensions glob covers all of packages/*
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── packages/             # one extension per folder, each independently installable
│   ├── permission-gate/
│   └── hello/
└── shared/               # internal libraries shared by extensions
    └── pi-utils/
```

pi loads extensions via [jiti](https://github.com/unjs/jiti), so `.ts` files run
directly — **there is no build step**. TypeScript config is only for type
checking.

## Develop

```bash
pnpm install            # installs deps and links workspace packages
pnpm check              # typecheck + lint + format check — run before commit
pnpm typecheck          # type-check every package
pnpm lint               # oxlint (Rust, fast); pnpm lint:fix applies fixes
pnpm format             # oxfmt (write); pnpm format:check is the CI gate
```

## Load extensions into pi

| Goal                                         | Command                               |
| -------------------------------------------- | ------------------------------------- |
| Try a single extension                       | `pi -e ./packages/hello/src/index.ts` |
| Load **all** extensions from this repo       | `pi install ./`                       |
| Pin into project settings (shared with team) | `pi install -l ./`                    |
| Remove                                       | `pi remove my-pi`                     |

`pi install ./` points at the repo in place — edits are picked up on `/reload`.

## Distribute

- **As a whole (git):** push to a remote, then anyone can run
  `pi install git:github.com/<you>/my-pi@v1`. The root `pi.extensions` glob
  loads every package.
- **Individually (npm):** drop `"private": true` from a package, then
  `pnpm publish --filter @my-pi/hello`. Users install with
  `pi install npm:@my-pi/hello`.

## Add a new extension

1. Copy `packages/hello/` to `packages/<name>/`.
2. Edit `package.json`: set `name` to `@my-pi/<name>`, update `description`.
3. Write your factory in `src/index.ts` (`export default function (pi) { … }`).
4. It is auto-picked up by the root glob and by `pnpm -r typecheck`.

## Notes

- pi core packages (`@earendil-works/*`, `typebox`) are declared as
  `peerDependencies: "*"` per pi convention — pi provides them at runtime, pnpm
  auto-installs them for type checking.
- Keep extensions decoupled: depend on `shared/*`, not on sibling `packages/*`.
