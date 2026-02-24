---
name: execute-plan
description: Execute the implementation plan using the LTM/STM two-file workflow. Use when the user says start, begin, continue, resume, or wants to execute implementation steps.
---

# Execute Implementation Plan

Runs the execution cycle against the LTM/STM two-file system. Requires that `implementation_plan.md` has already been generated and approved.

@implementation_plan.md
@implementation_state.md

## When to Use

- User says "start", "begin", "continue", or "resume"
- User says "start phase N" or "start step N.M"
- User provides a fix after an error and wants to retry

## Pre-check

Before starting, verify:
1. `implementation_plan.md` contains an actual plan (not just the empty template). If empty, tell the user to run `/generate-plan` first.
2. `implementation_state.md` exists and has valid structure. If corrupted, rebuild it from the plan.

## Execution Model

Execution is **continuous within a phase** but **pauses between phases**.

- Within a phase: complete each step, update STM, proceed to the next step automatically.
- At the end of a phase: stop, report what was accomplished, and ask for approval to continue to the next phase.
- On error: stop immediately regardless of phase boundary.

This gives the user natural review points without requiring approval on every step.

## Parallel Execution Criteria

Steps may be run **in parallel** only when ALL of the following hold:

- **Same phase** — All steps are in the same phase.
- **No shared deliverables** — No step in the batch creates or modifies a file or artifact that another step in the batch creates or modifies.
- **No explicit ordering** — The plan does not require one step after another (e.g. "Step 2.2 depends on 2.1" or "Run after 2.1").
- **Marked or inferred** — The plan marks a parallel group (e.g. "**Parallel group:** Steps 2.1, 2.2, 2.3") or the executor infers from deliverables that the next N steps have no overlaps.

When in doubt, run sequentially. Parallel is an optimization, not a requirement.

## Parallel execution

When the next step(s) form a **parallel batch** (see Parallel Execution Criteria):

1. **Detect batch** — At the start of a phase or when choosing next steps, look ahead in the plan: if the plan has a line "**Parallel group:** Steps X.Y, X.Z, …" then those steps form a batch. Alternatively, infer a batch when the next N steps in the phase have no overlapping deliverables and no explicit ordering.
2. **Run batch** — Invoke one subagent (or one focused execution) per step in the batch **in the same turn** (e.g. "Run step 2.1, 2.2, and 2.3 in parallel"), so Cursor runs them concurrently. Each subagent receives the step ID, deliverables, and verify list; no subagent modifies another's deliverables.
3. **After batch completes** — Update STM once: append one **Completed Items** entry per step in the batch, set **Current Task / Next Action** to the next step (or next batch), clear **Errors / Blockers** if all succeeded. If any step in the batch failed, see **Parallel batch — on error** below.
4. **Default** — When no parallel group is marked and deliverables are not clearly independent, run the next step sequentially (existing Execution Cycle).

## Execution Cycle

For each step in the current phase:

### 1. Read STM

Read `implementation_state.md` → find `## Current Task / Next Action`.
- If all tasks are complete → stop and report final status.
- If the current task is the first step of a new phase → report the phase transition and confirm before proceeding.

### 2. Read LTM

Read `implementation_plan.md` → locate the matching step.
Understand every deliverable and verification criterion for that step.

### 3. Execute Task

Perform all actions required by the step:
- Create/modify files as specified in the plan
- Follow project conventions from the cursor rules
- Run verification commands listed in the step

### 4. Handle Outcome

**On Success → Update STM and proceed:**

Update `implementation_state.md` with ALL of the following:
- `## Overall State` — increment completed count, update phase if needed
- `## Completed Items` — append entry: Task ID, action taken, outcome, observations
- `## Last Action Summary` — overwrite with this task's summary
- `## Errors / Blockers` — clear (set to None)
- `## Current Task / Next Action` — set to the NEXT step from plan, or mark complete

Then:
- If the next step is **in the same phase** → briefly report completion and proceed to the next cycle.
- If the next step is **in a new phase** → report the phase completion summary and ask for approval to start the next phase.
- If there are **no more steps** → report final completion status, then **delete both** `implementation_plan.md` and `implementation_state.md` (completion cleanup).

**On Error → Record and STOP:**

Update `implementation_state.md`:
- `## Errors / Blockers` — record the error message and description
- `## Last Action Summary` — record what was attempted and the failure
- Do NOT advance `## Current Task / Next Action`

**STOP.** Report the error with enough context for the user to understand what went wrong and suggest possible fixes. **Wait for user instruction.**

**Parallel batch — on error:** If one or more steps in a parallel batch fail: record the first (or all) failure(s) in **Errors / Blockers**, update **Last Action Summary** to note which step(s) failed, set **Current Task / Next Action** to the failed step (e.g. "Retry Step X.Y") and STOP. Do not advance to the next step until the user resolves or retries.

## State File Format

The STM (`implementation_state.md`) uses this structure:

```markdown
# Implementation State (STM)

## Overall State
- **Current Phase:** [Phase name from plan]
- **Overall Progress:** [N of M tasks completed]

## Current Task / Next Action
- **Task ID:** [Step X.Y — Name] or [Steps X.Y, X.Z (parallel batch)]
- **Description:** [Brief description]
- **Status:** Pending | In Progress

When a parallel batch is in progress, list multiple step IDs (e.g. "Steps 2.1, 2.2, 2.3 (parallel batch)"). When the batch completes, replace with the single next step or "Phase complete" / "All complete". Append one **Completed Items** entry per completed step in the batch.

## Completed Items (Log for Context)
- **Task ID:** Step X.Y — Name
- **Action Taken:** [What was done]
- **Outcome:** Success — [brief result]
- **Observations:** [Notes]
---

## Last Action Summary
- **Task ID:** [Most recent task]
- **Action Taken:** [Summary]
- **Outcome:** [Success/Failure + detail]
- **Observations:** [Notes]

## Errors / Blockers
- **Error Message (if any):** [error or None]
- **Blocker Description:** [description or None]
```

## Starting

1. Read `implementation_state.md` to find `## Current Task / Next Action`
2. Read `implementation_plan.md` to get full details for that task
3. State the task you will perform and which phase it belongs to
4. Ask **once** for confirmation to begin
5. Upon confirmation, start the Execution Cycle (continuous within the current phase)

## Pre-completion gate

**Before** any completion cleanup (report, commit, delete), when **all steps are complete**:

1. **Run the client project's test and lint** — Detect commands the same way as generate-plan (Step 3): check `package.json` scripts, `Makefile`, `Cargo.toml`, `pyproject.toml`, etc. for test and lint commands. Run the project's **test** command. Run the project's **lint** command if the project has one.
2. **If test or lint fails:** Do **not** commit. Do **not** delete LTM or STM. Update `implementation_state.md`: set **Errors / Blockers** with the failure (e.g. "Pre-completion gate failed: test failed" or "lint failed"). Report the failure to the user. **STOP** and wait for user instruction.
3. **If the project has no lint command,** only the test command is required. If the project has neither test nor lint, proceed to completion cleanup (report → commit → delete).
4. **Only when the gate passes** (test and lint both pass, or only test/lint exists and passes) proceed to **Completion Cleanup** below.

When all steps are complete and the gate passes, you may (where appropriate) present the user with options per the commit-on-complete skill—commit with plan-derived message, push and create PR, keep as-is, or discard—then proceed with the chosen action. This is optional enrichment; the default remains: report → workflow-diagram → commit → delete LTM/STM.

## Completion Cleanup

**Only after the pre-completion gate passes**, when **all steps are complete** (no more steps in the plan):

1. Report the final completion status to the user.
2. **Refresh workflow diagram:** Run the workflow-diagram skill: produce or update the project's workflow/architecture diagram so it reflects the completed plan (see workflow-diagram skill). This runs **just before** the commit so the commit includes the refreshed diagram. If diagram refresh fails (e.g. write error), report to the user but do not block; proceed to commit and cleanup.
3. **Commit the completed work** (so changes are not left uncommitted):
   - Read `implementation_plan.md` to get **Source** (Reference) and **Scope**.
   - Build a commit message: e.g. `feat: [first Scope bullet]` or, if Reference is a ticket/issue, `chore(plan): [Reference]`.
   - Run `git add -A` (or `git add .`), then `git commit -m "<message>"`.
   - If the project is **not a git repo** or **git commit fails**: report the issue to the user, then still proceed to delete LTM and STM so cleanup completes. Do not block cleanup on commit success.
   - **Note:** When the pre-completion gate is in effect (see execute-plan skill), commit and cleanup run only after the gate (project test + lint) passes.
4. **Delete** `implementation_plan.md`.
5. **Delete** `implementation_state.md`.

This removes the plan and state files so the project is clean. The user can run `/generate-plan` again for a new task.

## Resuming After an Error

1. Read `## Errors / Blockers` in STM to understand the failure
2. Apply the user's guidance
3. Re-attempt the failed task
4. On success, clear the error, update STM, resume the cycle
