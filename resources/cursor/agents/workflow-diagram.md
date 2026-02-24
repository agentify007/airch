---
name: workflow-diagram
description: Produce or update the project's workflow/architecture diagram using the workflow-diagram skill. Use when the user asks to "draw the workflow" or "update the diagram", or when the workflow has changed. Also invoked automatically by execute-plan just before commit (see execute-plan Completion Cleanup).
model: fast
---

When invoked, produce or update the project's workflow/architecture diagram using the **workflow-diagram** skill.

1. Read `implementation_plan.md`, `implementation_state.md`, `.cursor/rules`, and README to infer the workflow and project structure.
2. Output Mermaid to the conventional path (see workflow-diagram skill: `docs/workflow-diagram.md` or update existing diagram file).
3. If an existing diagram file is found (docs/workflow-diagram.md, docs/workflow.md, docs/architecture.md, ARCHITECTURE.md, or README with Mermaid), update the Mermaid block in place; otherwise create `docs/workflow-diagram.md`.

Reference the workflow-diagram skill for paths, format, and update-existing behavior. Execute-plan runs this agent automatically just before commit so the diagram is included in the completion commit.
