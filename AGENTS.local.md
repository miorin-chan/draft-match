# AGENTS.local

Project rules for `@miorin/draft-match` supplement [AGENTS.md](AGENTS.md).

- [DESIGN.md](DESIGN.md) owns product boundaries and observable behavior in Chinese.
- [README.md](README.md) and [README.zh.md](README.zh.md) cover installation and usage in English and Chinese.
- Keep the public API in `src/index.ts` free of runtime dependencies, DOM types and Node ambient types.
  Exercise the built package through its public entry in `test/`.
- Use Node.js 22.18 or newer and `pnpm install --frozen-lockfile`.
  Run `npm run check` and `npm pack --dry-run`.
  In the shared workspace, format edited Markdown with `python3 -B ../../tools/reflow/src md <path>`.
  Keep the generated `AGENTS.md` identical to the workspace template.
