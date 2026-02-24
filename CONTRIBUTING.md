# Contributing to airch

Thanks for your interest in contributing. This document explains how to get set up and how we work.

## Development setup

- **Node.js** ≥22 (see `engines` in `package.json`)
- **pnpm** for package management

```bash
git clone https://github.com/agentify007/airch.git
cd airch
pnpm install
pnpm run build
```

Run tests:

```bash
pnpm test
```

Lint:

```bash
pnpm run lint
```

## Workflow

This project uses a plan-driven workflow (see [development-workflow.mdc](.cursor/rules/development-workflow.mdc)):

1. **Plan first** — Use `/generate-plan` (or equivalent) to create or align with an implementation plan.
2. **One task at a time** — Work through the plan; don’t skip steps or work on multiple steps in parallel unless the plan allows it.
3. **Verify** — Run the verification listed for each step before marking it complete.
4. **Tests** — Ensure `pnpm test` passes before submitting a PR.

## Code conventions

- **TypeScript** — Follow the project’s TypeScript conventions (see `.cursor/rules/typescript-conventions.mdc` when editing `src/` or `tests/`).
- **CLI** — Commands live in `src/commands/`; use the existing Commander.js patterns (see `.cursor/rules/cli-patterns.mdc`).
- **Naming** — kebab-case for filenames; see [project-overview.mdc](.cursor/rules/project-overview.mdc) for structure and naming.
- **Templates** — Do not modify files in `templates/` for product behaviour; they are immutable assets. Use `resources/` for shipped content that can be updated.

## Submitting changes

1. Open an issue (or comment on an existing one) to discuss the change if it’s non-trivial.
2. Create a branch from `main` (e.g. `fix/thing` or `feat/thing`).
3. Make your changes, keep commits focused, and run `pnpm test` and `pnpm run lint`.
4. Push and open a **Pull Request** against `main`.
5. Fill out the PR template; link any related issues.
6. Address review feedback. Once approved, maintainers will merge.

## Reporting bugs

Use the [Bug report](.github/ISSUE_TEMPLATE/bug_report.md) template. Include:

- Node and pnpm versions
- Steps to reproduce
- Expected vs actual behaviour
- Relevant logs or output

## Feature requests

Use the [Feature request](.github/ISSUE_TEMPLATE/feature_request.md) template. Describe the use case and how it fits with the existing plan/execute workflow.

## Questions

Open a [Discussion](https://github.com/agentify007/airch/discussions) or an issue with the question label.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
