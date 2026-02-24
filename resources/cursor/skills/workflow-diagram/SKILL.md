---
name: workflow-diagram
description: "Produce or update a visual (Mermaid) diagram of how the project and its workflow work. Use when the user asks for a workflow/architecture diagram, or when execute-plan runs it automatically just before commit. Updates existing diagram files when present."
---

# Workflow Diagram

Produce or update a **visual diagram** of how the project (and its workflow) works, in **Mermaid** format. Usable by clients on their own projects; execute-plan runs this skill automatically just before git commit so the diagram is included in the completion commit.

## When to Use

- User asks for a "workflow diagram", "architecture diagram", "how this project works", or "update the diagram"
- After the workflow or plan changes (e.g. new plan generated, phase completed) and the project has or should have a diagram
- **Automatically:** execute-plan runs this skill in Completion Cleanup, immediately before the commit step, so the refreshed diagram is committed with the rest of the work

## What to Produce

A visual diagram in **Mermaid** format (flowchart or sequence diagram) showing:

1. **airch workflow** — Input → generate-plan → LTM → execute-plan cycle (read LTM/STM → execute task → update STM) → pre-completion gate → refresh diagram → commit → delete LTM/STM
2. **Current project** — Any project-specific flow from `.cursor/rules`, `implementation_plan.md` phases, or README

Prefer one diagram that fits both "airch workflow" and "this project's use of it" unless the user wants separate diagrams.

## Where to Write

- **Default path:** `docs/workflow-diagram.md` (or `docs/architecture.md` if that convention fits the project)
- Include a Mermaid code block and optional short prose above it

## Update Existing

Before creating a new file, search for existing diagram files in this order:

- `docs/workflow-diagram.md`
- `docs/workflow.md`
- `docs/architecture.md`
- `ARCHITECTURE.md`
- `README.md` (if it contains a Mermaid code block)

If any exist and contain a Mermaid code block (e.g. ` ```mermaid `), update that file by replacing or refreshing the Mermaid block and keeping surrounding content where reasonable. If none exist, create `docs/workflow-diagram.md`.

## Client Use

Clients can use this skill on their own projects to generate or refresh workflow/architecture diagrams. The same logic applies: infer from their `.cursor/rules`, `implementation_plan.md` phases, and README; write to the default path or update an existing diagram file.

## Output Format (Example)

Example Mermaid flowchart for the airch workflow (keep accurate to execute-plan and development-workflow rules):

```mermaid
flowchart LR
  Input[Input: text / Jira / GitHub]
  Input --> Gen[generate-plan]
  Gen --> LTM[implementation_plan.md]
  LTM --> Exec[execute-plan]
  Exec --> Read[Read STM / LTM]
  Read --> Task[Execute task]
  Task --> Update[Update STM]
  Update --> Exec
  Exec --> Gate[Pre-completion gate: test + lint]
  Gate --> Diagram[Refresh workflow diagram]
  Diagram --> Commit[Commit]
  Commit --> Cleanup[Delete LTM / STM]
```

## When to Refresh

1. **Just before commit** — execute-plan runs this skill automatically in Completion Cleanup, immediately before the git commit, so the commit includes the refreshed diagram.
2. **On user request** — e.g. "draw the workflow", "update the diagram".
3. **After plan or workflow changes** — e.g. new plan generated, workflow-related rules changed. If the project has an existing diagram file (see paths above), refresh it so the diagram stays in sync.

If diagram refresh fails (e.g. write error), report to the user but do not block completion; execute-plan will still proceed to commit and cleanup.
