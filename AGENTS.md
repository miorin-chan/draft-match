# Agent Guidelines

Package-specific rules for `@miorin/draft-match`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, and `packages/AGENTS.md`.

- [DESIGN.md](DESIGN.md) owns product boundaries and observable behavior in Chinese.
- [README.md](README.md) and [README.zh.md](README.zh.md) cover installation and usage in English and Chinese.
- Keep the public API in `src/index.ts` free of runtime dependencies, DOM types and Node ambient types.
  Exercise the built package through its public entry in `test/`.
- Use Node.js 22.18 or newer and `pnpm install --frozen-lockfile`.
  Run `pnpm run check` and `pnpm pack --dry-run`.
