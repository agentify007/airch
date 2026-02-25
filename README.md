# airch

A structured agentic development workflow for Cursor. Takes a task description, Jira ticket, or GitHub issue as input, generates a step-by-step implementation plan, then executes it autonomously with full state tracking.


## How It Works

Two files, two phases:

| File | Role | Access |
|------|------|--------|
| `implementation_plan.md` | **LTM** — Generated plan with phases, steps, deliverables, verification | Read-only during execution |
| `implementation_state.md` | **STM** — Current task, progress log, errors | Read/write |

```
Input (text / Jira / GitHub)
  → /generate-plan → fills implementation_plan.md
  → User reviews and approves
  → /execute-plan → reads plan, executes tasks, updates state
  → Repeat until done or error
```

## Getting Started

### Initialize a project

From the directory you want to use as your project (or an empty folder):

```bash
airch onboard              # interactive setup (recommended)
airch init                 # init in current directory
airch init --wizard        # same as onboard
airch init [path]          # or give a path
airch init --workspace <path> --name <name>
```

### Install from source (first release / personal projects)

You can install airch without publishing to npm:

**From a tarball** (e.g. after downloading a [release](https://github.com/agentify007/airch/releases) artifact):

```bash
npm install -g ./airch-0.1.0.tgz
```

**From git** (the `prepare` script runs the build on install):

```bash
npm install -g git+https://github.com/agentify007/airch.git
```

**From a local clone:**

```bash
git clone https://github.com/agentify007/airch.git
cd airch
npm run build
npm link
# then in any project:
airch onboard
```

Or with npm: `npm run build && npm link`. To install globally from the repo: `pnpm add -g .` or `npm install -g .` (from the airch directory after build).

### 1. Provide your task

Give the AI something to plan. Any of these works:

**Direct text:**
```
Build a REST API for user registration with email verification
```

**Jira ticket:**
```
Plan PROJ-123
```

**GitHub issue:**
```
Plan #42
```

The `/generate-plan` skill will automatically:
- Fetch the full ticket/issue details (via Jira MCP or `gh` CLI)
- Analyze the current codebase for context
- Generate a structured plan with phases, steps, deliverables, and verification criteria
- Write it to `implementation_plan.md`
- Initialize `implementation_state.md` at the first step

### 2. Review the plan

The AI presents a summary and waits for your approval. Open `implementation_plan.md` to review the full details. You can ask for changes before approving.

### 3. Start execution

```
start
```

The AI reads the state file, finds the current task, reads the plan for details, and starts working. It executes continuously — task after task — stopping only on errors or completion.

### 4. Control execution

| You say | What happens |
|---------|-------------|
| `start` / `continue` / `resume` | Pick up from where state file left off |
| `start phase 2` | Jump to Phase 2 and begin |
| `start step 3.1` | Jump to Step 3.1 and begin |
| *(provide a fix after error)* | AI retries the failed task and resumes |

Steps in a phase can run **in parallel** when the plan marks them as a parallel group (no shared deliverables); see the execute-plan skill.

### 5. Verify and test

After tasks complete, use the subagents:

```
Use the verifier to check the last 3 completed tasks
```

```
Run the tests
```

## Project Structure

```
airch/
├── .cursor/
│   ├── rules/                          # Persistent context
│   │   ├── development-workflow.mdc    # Always-apply: two-phase protocol + @file refs
│   │   ├── project-overview.mdc        # Always-apply: tech stack, structure
│   │   ├── typescript-conventions.mdc  # File-scoped: TS standards
│   │   ├── cli-patterns.mdc            # File-scoped: Commander.js patterns
│   │   ├── template-patterns.mdc      # File-scoped: template engine patterns
│   │   └── testing-patterns.mdc        # File-scoped: Vitest patterns
│   ├── skills/                         # On-demand workflows (see docs/SKILLS-USAGE.md)
│   │   ├── generate-plan/SKILL.md
│   │   ├── execute-plan/SKILL.md
│   │   ├── brainstorming/SKILL.md
│   │   ├── commit-on-complete/SKILL.md
│   │   ├── workflow-diagram/SKILL.md
│   │   ├── verification-before-completion/SKILL.md
│   │   ├── test-driven-development/SKILL.md
│   │   ├── systematic-debugging/SKILL.md
│   │   ├── writing-skills/SKILL.md
│   │   ├── ui-ux-pro-max/SKILL.md
│   │   ├── github/SKILL.md
│   │   ├── gh-issues/SKILL.md
│   │   ├── coding-agent/SKILL.md
│   │   ├── skill-creator/SKILL.md
│   │   ├── summarize/SKILL.md
│   │   └── session-logs/SKILL.md
│   └── agents/                         # Delegated specialists
│       ├── verifier.md                 # Validates work against plan criteria
│       └── test-runner.md              # Runs tests after code changes
├── docs/
│   ├── workflow-diagram.md             # Mermaid diagram (refreshed by execute-plan before commit)
│   └── SKILLS-USAGE.md                # Full skill reference
├── resources/                          # Shipped with the tool (airch init copies into .cursor)
│   └── cursor/
│       ├── skills/                    # All skills above
│       ├── agents/                     # verifier, test-runner, workflow-diagram
│       └── rules/                      # development-workflow + stacks (nodejs, java, etc.)
├── templates/                          # IMMUTABLE — LTM/STM templates
│   ├── implementation_plan.md
│   └── implementation_state.md
├── implementation_plan.md             # LTM — generated plan (starts empty)
├── implementation_state.md            # STM — progress tracker
└── README.md
```

## How the Cursor Features Fit Together

```
┌─────────────────────────────────────────────────────┐
│  Rules (always-apply)                               │
│  • development-workflow.mdc — protocol + @file refs │
│  • project-overview.mdc — project context           │
├─────────────────────────────────────────────────────┤
│  Rules (file-scoped, loaded when touching files)    │
│  • typescript-conventions — {src,tests}/**/*.ts     │
│  • cli-patterns — src/commands/**/*.ts              │
│  • template-patterns — src/template + resources     │
│  • testing-patterns — tests/**/*.ts                 │
├─────────────────────────────────────────────────────┤
│  Skills (on-demand) — full list in docs/SKILLS-USAGE│
│  • generate-plan, execute-plan — core workflow     │
│  • brainstorming, commit-on-complete, workflow-     │
│    diagram, verification-before-completion, TDD,    │
│    systematic-debugging, writing-skills, ui-ux-     │
│    pro-max, github, gh-issues, coding-agent, etc.   │
├─────────────────────────────────────────────────────┤
│  Subagents (delegated, isolated context)            │
│  • verifier — validates work against plan criteria  │
│  • test-runner — runs pnpm test, fixes failures     │
└─────────────────────────────────────────────────────┘
```

**Rules** provide persistent context (always or when files match).
**Skills** provide actionable workflows loaded on demand (saves tokens).
**Subagents** handle delegated tasks in isolated context windows (saves main context).
**Semantic search** works automatically — file organization is optimized for it.

The **workflow diagram** lives in [docs/workflow-diagram.md](docs/workflow-diagram.md). Execute-plan refreshes it automatically just before the completion commit so the diagram stays in sync.

For a **full list of skills and how to use each**, see **[docs/SKILLS-USAGE.md](docs/SKILLS-USAGE.md)**.

## Input Sources

### Direct Text
Just describe what you want to build. The AI analyzes the codebase and generates a plan.

### Jira Tickets
Provide a ticket key like `PROJ-123`. The skill uses the Atlassian MCP server to fetch the ticket summary, description, acceptance criteria, and linked issues.

### GitHub Issues
Provide an issue URL or `#number`. The skill uses the `gh` CLI to fetch the issue title, body, labels, and linked references.

## Adapting for Your Own Project

1. **Copy the `.cursor/` directory** — rules, skills, and agents are project-agnostic
2. **Keep `implementation_plan.md` and `implementation_state.md`** as empty templates
3. **Update `project-overview.mdc`** — replace with your tech stack and directory structure
4. **Update the file-scoped rules** — swap TypeScript/Vitest conventions for your stack
5. **Provide a task** — the generate-plan skill handles the rest

The core workflow (generate plan → review → execute → verify) works with any language, framework, or project type.

## Tech Stack

- TypeScript 5.9+, Node.js ≥22
- pnpm, Commander.js, chalk, js-yaml
- Vitest for testing, oxlint for linting, tsdown for bundling

## License

MIT — see [LICENSE](LICENSE).

For contributing, code of conduct, and security, see [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).
