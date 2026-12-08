# AGENTS.md — Arffornia_Assets

Blockbench models of Arffornia and the pipeline that exports every asset made from them (icons, turntables,
GeckoLib models for the mod, early window and title layers, website hero loops, UI tokens). Commands, map and
links: `README.md`. Concept-to-model pipeline: `docs/PIPELINE.md`. Model rules: `docs/MODEL-RULES.md`.

## Commands
- `npm ci`, then `npm run check` (CI gate: `out/` is stale), `npm run lint`, `npm test`, `npm run tokens:check`.

## Hard rules
- English for code, docs, commits, issues and PRs. Conventional Commits.
- Free tools only; fonts OFL and vendored in `ui/fonts/`. Never hand-edit generated files in `out/`.
- A model PR at `docs/PIPELINE.md` step 14 (Approve) waits for the owner: art direction approval is his.
- Agents may merge their own PR after green CI and an `/arffornia:review` stamp (owner decision 2026-11-07, docs/decisions/log.md). Tags, releases and production changes are the owner's.
- Owner decisions: docs/decisions/log.md in Arffornia/docs.
