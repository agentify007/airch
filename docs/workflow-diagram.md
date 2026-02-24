# Workflow Diagram

How the airch project and its plan-driven workflow work.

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

This diagram is refreshed automatically by execute-plan just before the completion commit (workflow-diagram skill).

**Project context:** airch ships a full skill set (generate-plan, execute-plan, brainstorming, commit-on-complete, workflow-diagram, verification-before-completion, test-driven-development, systematic-debugging, writing-skills, ui-ux-pro-max, github, gh-issues, coding-agent, skill-creator, summarize, session-logs) and subagents (verifier, test-runner). Init copies the `resources/cursor/` bundle (skills, agents, rules, optional stack rule) into the project’s `.cursor/`. When the project has Tailwind (or a configured UI stack), init also writes `.cursor/rules/ui-stack.mdc` so ui-ux-pro-max focuses on that stack. See README and docs/SKILLS-USAGE.md.
