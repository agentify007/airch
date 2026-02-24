---
name: generate-plan
description: Generate an implementation plan from a task description, Jira ticket, or GitHub issue. Use when starting a new task, when the user provides a ticket/issue, or when implementation_plan.md is empty.
---

# Generate Implementation Plan

Takes a task description from any source and produces a structured **`implementation_plan.md`** (LTM) in the project with phases, steps, deliverables, and verification criteria.

## Boundary: Plan Only — No Implementation

**Generate-plan is planning only.** You must:

- **Only write** these two files: `implementation_plan.md` and `implementation_state.md`. No other file writes.
- **Do not** create, modify, or delete any source code, tests, or config files.
- **Do not** run any implementation step from the plan (no coding, no build/test/lint for the task).
- **Do not** start executing the plan. Execution happens only when the user says "start" or "begin" and the execute-plan skill is used.

Exploring the codebase (read-only) to gather context and detect project environment is allowed. Writing the plan and state files is the only allowed write. Stop after presenting the plan for review.

## When to Use

- User describes a task or feature to build
- User provides a Jira ticket key (e.g., `PROJ-123`)
- User provides a GitHub issue URL or number
- `implementation_plan.md` is empty / contains only the template
- User says "plan this", "create a plan for", or similar

## Input Sources

### 1. Direct Text

User describes the task in chat. Extract scope, requirements, and constraints from their message.

### 2. Jira Ticket

When the user provides a Jira ticket key (e.g., `PROJ-123`):

1. Use the Atlassian MCP server to fetch the ticket (check available MCP tools for the correct method)
2. Extract: summary, description, acceptance criteria, priority, linked issues
3. If the ticket references other tickets, fetch those too for context

### 3. GitHub Issue

When the user provides a GitHub issue URL or `#number`:

1. Run `gh issue view <number> --json title,body,labels,milestone,assignees`
2. Extract: title, description, labels, milestone context
3. If the issue references other issues or PRs, fetch those for context

## Plan Generation Process

### Step 1: Deduce Task Type (Bug vs Feature)

From the user input, **classify the task** as **bug** or **feature**. Use this to shape phases and steps.

**Treat as BUG when:**
- Wording: "fix", "bug", "broken", "error", "fails", "incorrect", "wrong", "issue", "regression", "not working", "crash", "exception"
- Jira/Linear: issue type is Bug
- GitHub: label "bug", "bugfix", "type: bug"; or title/body clearly describes incorrect behavior
- User describes unexpected behavior, reproduction steps, or "it should X but it does Y"

**Treat as FEATURE when:**
- Wording: "add", "implement", "new", "support", "allow", "introduce", "create", "build"
- Jira/Linear: issue type is Story, Feature, Task (unless description is clearly a bug)
- GitHub: label "enhancement", "feature", "type: feature"
- User describes new capability or change in product behavior

**If ambiguous:** Prefer **feature**. If the input is a mix (e.g. "fix the API so it supports X"), choose based on the primary goal and state the classification in the plan.

**Record the classification** in the plan under **Source** (see Step 6). Use it to design phases: bug plans typically include Reproduce → Root cause → Fix → Test; feature plans typically include Design → Implement → Test → Polish.

### Step 2: Gather Context

- Read the task input (text, Jira, or GitHub)
- Explore the current codebase to understand existing architecture, patterns, and conventions
- Identify affected files, modules, and dependencies
- Note the tech stack and project conventions from cursor rules

### Step 3: Detect Project Environment

Discover what tools and commands are available so plan verification steps are accurate:

- **Package manager:** check for `pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`, `bun.lockb`, `Cargo.lock`, `go.sum`, `Pipfile.lock`, `poetry.lock`, etc.
- **Test runner:** check `package.json` scripts, `Makefile`, `Cargo.toml`, `pyproject.toml`, etc. for test commands
- **Build tool:** check for build/compile scripts or config (`tsconfig.json`, `Cargo.toml`, `Makefile`, etc.)
- **Linter:** check for lint configs (`.eslintrc`, `oxlint`, `ruff`, `clippy`, etc.)

Use the detected commands in the **Verify** sections of the plan. Never assume a specific tool — use what the project actually has.

### Step 4: Analyze

Evaluate the task and produce findings:
- What components are affected?
- What are the dependencies and prerequisites?
- What are the risks, unknowns, or areas needing investigation?
- Are there existing patterns to follow?
- What existing tests or infrastructure can be reused?

### Step 5: Design the Plan

Break the work into **sequential phases**, each with **numbered steps**. Every step must include:

- **Deliverables** — exactly what files to create or modify
- **Verify** — concrete commands or checks to confirm the step is done correctly (use detected project commands)

Guidelines:
- Start with a design/planning phase if the task is complex (architecture decisions before code)
- Order steps so each builds on the previous — no forward dependencies
- Keep steps small enough to complete in one focused session
- Include test steps alongside implementation — don't leave testing to the end
- **Final verification (required):** Every plan **MUST** end with a final verification phase (e.g. "Phase N: Final verification") or a final step in the last phase. That step's **Verify** section must include: run the project's **test** command (from Step 3 detection), run the project's **lint** command if the project has one, and optionally **build** if the project has a build script. Use the same detection as Step 3 (package.json scripts, Makefile, Cargo.toml, pyproject.toml, etc.). This ensures the client's tests and lint are always run before plan completion.
- End with a verification/polish phase
- Each phase should represent a meaningful milestone the user can review
- **For bugs:** include a reproduce/root-cause step early; then fix, test, verify.
- **For features:** include design/scope if non-trivial; then implement, test, polish.
- **Parallel groups:** When a phase has multiple steps that do not share deliverables and have no ordering requirement, add after the phase header: **Parallel group:** Steps N.M, N.M+1, … may run in parallel (no shared deliverables). Omit if steps must run in order.

### Step 6: Write the Plan

Write the completed plan to **`implementation_plan.md`** (in the project root or workspace) following this format:

```markdown
# Implementation Plan (LTM)

> **This file is READ-ONLY during execution.**

---

## Source

- **Input type:** text | jira | github
- **Reference:** [ticket key, issue URL, or "direct input"]
- **Task type:** bug | feature — deduced from the user input (wording, labels, issue type)
- **Generated at:** [ISO 8601]

## Scope

- [Goal 1]
- [Goal 2]
- ...

## Analysis Findings

[Summary of codebase analysis, impacts, dependencies, risks]

## Phase 1: [Phase Name]

Optional — if steps in this phase can run in parallel: **Parallel group:** Steps 1.1, 1.2 may run in parallel (no shared deliverables).

### Step 1.1 — [Step Name]

**Deliverables:**
- [File or artifact]
- ...

**Verify:**
- [Command or check]
- ...

### Step 1.2 — [Step Name]
...

## Phase 2: [Phase Name]
...
```

### Step 7: Initialize the State

After writing the plan, update `implementation_state.md`:

- Set `## Overall State` to the first phase name and total step count
- Set `## Current Task / Next Action` to the first step (Step 1.1)
- Clear any previous completed items, summaries, or errors

### Step 8: Present for Review

Show the user:
1. The **task type** deduced (bug or feature) and why
2. A summary of the plan (phases, step count, and what each phase delivers)
3. The input source and what was extracted
4. Detected project environment (package manager, test runner, build tool)
5. Ask the user to **review and approve** before execution begins

**Do NOT begin execution.** Do not implement any step from the plan. The user must explicitly say "start" or "begin" (or use execute-plan) to run the implementation.
