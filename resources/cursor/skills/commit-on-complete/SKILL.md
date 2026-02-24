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

## What to Do

1. **Read the plan** — Open `implementation_plan.md` and read **Source** (Reference) and **Scope**.
2. **Build the commit message** using the same convention as execute-plan:
   - Prefer: `feat: complete implementation — [first Scope bullet]`
   - If Reference is a ticket or issue: `chore(plan): complete [Reference]`
   - Keep the message concise (single line).
3. **Stage and commit:**
   - `git add -A` (or `git add .`)
   - `git commit -m "<message>"`
4. **If not in a git repo or commit fails:** Report the issue to the user. Do not block; if you were about to delete LTM/STM, you may still remove them so the project is clean.

## Message Format

- **Scope-based:** `feat: complete implementation — [first Scope bullet]`
- **Reference-based:** `chore(plan): complete [Reference]` (e.g. ticket key, issue URL, or "direct input")

Use the format that best fits the plan's Source and Scope.

## Fallback

- If the project is **not a git repository:** report "Not a git repository; skipping commit" and continue with any cleanup the user expects.
- If **git commit** fails (e.g. nothing to commit, pre-commit hook failed): report the error to the user; do not retry indefinitely.
