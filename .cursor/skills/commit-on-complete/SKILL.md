---
name: commit-on-complete
description: "Commit completed implementation work with a message derived from the plan. Use after execute-plan reports all steps complete, or when the user says 'commit the plan' or 'commit the implementation'. Execute-plan runs this automatically at completion; this skill is for reference or manual invocation."
---

# Commit on Plan Completion

Commit all current changes with a message derived from the implementation plan (LTM). Execute-plan already runs this automatically when all steps complete; use this skill when you need to do it manually or as a reference.

## When to Use

- After execute-plan reports that all steps are complete and the user wants a separate commit step
- When the user says "commit the plan", "commit the implementation", or similar
- When plan execution was done manually (e.g. without execute-plan) and you need to commit with a plan-derived message

**Note:** When using execute-plan, you do not need to invoke this skill — completion cleanup includes the commit step.

## When to Present Options

When the user has **not** explicitly asked to "commit the plan" and implementation is complete with tests/lint passing, you may present options before acting:

1. **Commit with plan-derived message** — Current default: stage and commit with message from plan (Scope or Reference).
2. **Push and create PR** — If applicable: push branch, then create a pull request (e.g. via `gh pr create` or the project’s workflow).
3. **Keep as-is** — No commit now; user will handle integration later.
4. **Discard/cleanup** — User wants to abandon or reset the work; confirm before any destructive action.

After the user chooses, execute that option. Adapt to single-branch flow (no worktree cleanup). When the user says "commit the plan" or execute-plan runs completion cleanup, proceed with commit as in **What to Do** below; no need to present options.

## What to Do

1. **Read the plan** — Open `implementation_plan.md` and read **Source** (Reference) and **Scope**.
2. **Build the commit message** using the same convention as execute-plan:
   - Prefer: `feat: [first Scope bullet]`
   - If Reference is a ticket or issue: `chore(plan): [Reference]`
   - Keep the message concise (single line).
3. **Stage and commit:**
   - `git add -A` (or `git add .`)
   - `git commit -m "<message>"`
4. **If not in a git repo or commit fails:** Report the issue to the user. Do not block; if you were about to delete LTM/STM, you may still remove them so the project is clean.

## Message Format

- **Scope-based:** `feat: [first Scope bullet]`
- **Reference-based:** `chore(plan): [Reference]` (e.g. ticket key, issue URL, or "direct input")

Use the format that best fits the plan's Source and Scope.

## Fallback

- If the project is **not a git repository:** report "Not a git repository; skipping commit" and continue with any cleanup the user expects.
- If **git commit** fails (e.g. nothing to commit, pre-commit hook failed): report the error to the user; do not retry indefinitely.
