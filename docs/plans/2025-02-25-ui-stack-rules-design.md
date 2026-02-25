# Design: UI stack rules under `ui-stack` folder

**Date:** 2025-02-25  
**Status:** Approved  
**Goal:** Per-project stack-specific UI/UX guidelines under `.cursor/rules/ui-stack/`, populated at init from bundle.

---

## Context

- **Upstream:** [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) provides stack-specific guidelines as CSV files under `src/ui-ux-pro-max/data/stacks/` (e.g. `html-tailwind.csv`, `react.csv`). Each row is a guideline (Category, Guideline, Description, Do/Don't, Code Good/Bad, Severity, Docs URL).
- **Airch today:** Detects UI stack from `package.json` and writes `.cursor/rules/ui-stack.mdc` with the stack id. The ui-ux-pro-max skill only has a short “Available Stacks” table; it does not include the full per-stack guideline content.
- **Gap:** The model knows “use html-tailwind” but not the 55+ Tailwind or 53+ React guidelines that upstream uses to drive design.

## Decision: Option B — Per-project rules under `ui-stack` folder

- **Bundle:** All stack rule files live under `resources/cursor/rules/ui-stack/` (e.g. `html-tailwind.mdc`, `react.mdc`, …). Content is markdown derived from upstream CSVs (one-time or scripted conversion).
- **Project after init:** `.cursor/rules/ui-stack.mdc` unchanged (pointer: “use stack X”). `.cursor/rules/ui-stack/` is created and **only the active stack’s file** is copied from the bundle (e.g. `html-tailwind.mdc`).
- **Skill:** ui-ux-pro-max SKILL.md instructs: read `.cursor/rules/ui-stack.mdc` for stack id, then read `.cursor/rules/ui-stack/<stack-id>.mdc` if present and apply those guidelines. If the file is missing, fall back to the existing short “Available Stacks” table.

## Behaviors

1. **Init:** After writing `ui-stack.mdc`, ensure `.cursor/rules/ui-stack/` exists and copy `resources/cursor/rules/ui-stack/<skillStack>.mdc` → `.cursor/rules/ui-stack/<skillStack>.mdc`. If the bundle has no file for that stack, skip the copy.
2. **Stacks to ship (initial):** html-tailwind, react, nextjs, vue, svelte, shadcn (matching current `mapToSkillStack`). Optional later: astro, nuxtjs, nuxt-ui, flutter, swiftui, react-native, jetpack-compose.
3. **Content source:** Convert upstream stack CSVs to .mdc (Category, Guideline, Description, Do/Don’t, Code Good/Bad, Severity, link). No Python or CLI at runtime.

## Out of scope

- Running the upstream Python search script or design-system generator.
- Copying all stack files into the project; only the active stack is copied.
