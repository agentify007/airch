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

**Project context:** airch ships a full skill set (generate-plan, execute-plan, brainstorming, commit-on-complete, workflow-diagram, verification-before-completion, test-driven-development, systematic-debugging, writing-skills, ui-ux-pro-max, github, gh-issues, coding-agent, skill-creator, summarize, session-logs) and subagents (verifier, test-runner). Init copies the `resources/cursor/` bundle into the project’s `.cursor/` and **only the stack rule valid for the detected project type** (e.g. Symfony → `project-stack.mdc` from symfony.mdc; other stacks are not copied). Project type is detected from composer.json (require/require-dev), package.json, or Java build files. When the project has a detected or configured UI stack (e.g. Tailwind, Next.js), init writes `.cursor/rules/ui-stack.mdc` and copies that stack’s guideline file into `.cursor/rules/ui-stack/<stack-id>.mdc` (e.g. `html-tailwind.mdc`). The ui-ux-pro-max skill reads that file when present and applies its guidelines. See README and docs/SKILLS-USAGE.md.
