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

**Project context:** airch includes skills from [obra/superpowers](https://github.com/obra/superpowers) (e.g. verification-before-completion, systematic-debugging); see `docs/superpowers-evaluation.md` and `resources/superpowers-skills/`.
