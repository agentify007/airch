# Skills usage guide

This document describes how to use each skill available in the airch project. Skills are loaded by Cursor from `.cursor/skills/` (in-repo) or from the `.cursor/` folder created by `airch init` (which copies the full `resources/cursor/` bundle: skills, agents, rules, and optionally a stack rule).

---

## Airch-native skills

### generate-plan

**When to use:** Starting a new task; the user describes a feature, provides a Jira ticket, or a GitHub issue; or `implementation_plan.md` is empty.

**How to use:**

1. Invoke when the user says “plan this”, “create a plan for …”, or provides a ticket/issue.
2. For **GitHub issues:** run `gh issue view <number> --json title,body,labels,milestone,assignees` (or use the **github** skill).
3. For **Jira:** use the Atlassian MCP server to fetch the ticket.
4. Deduce **bug vs feature** from wording/labels; record it in the plan under Source.
5. **Only write** `implementation_plan.md` and `implementation_state.md`. Do not implement steps or change other files.
6. Present the plan and ask for approval; do not start execution.

**See:** `.cursor/skills/generate-plan/SKILL.md`

---

### execute-plan

**When to use:** User says “start”, “begin”, “continue”, or “resume”; or wants to run implementation steps after a plan is approved.

**How to use:**

1. Ensure `implementation_plan.md` and `implementation_state.md` exist and the plan is not empty.
2. Read the current task from `implementation_state.md`, then the matching step from `implementation_plan.md`.
3. Execute the step (code, tests, verification), then update `implementation_state.md` (progress, next task, errors).
4. If there are no more steps: report completion, then **delete** `implementation_plan.md` and `implementation_state.md`.

**Parallel execution:** When the plan marks a **parallel group** (e.g. “**Parallel group:** Steps 2.1, 2.2, 2.3”) or the next steps in the phase have no shared deliverables and no ordering requirement, the agent may run those steps **in parallel** (e.g. via Cursor subagents in one turn). Criteria and STM format for batches are in the execute-plan skill.

**See:** `.cursor/skills/execute-plan/SKILL.md`

---

### brainstorming

**When to use:** When you want explicit design approval before planning; before any creative work (features, components, new behavior). Optional alongside generate-plan for design-first dialogue.

**How to use:**

1. Explore project context, then ask clarifying questions one at a time.
2. Propose 2–3 approaches with trade-offs and a recommendation.
3. Present the design in sections; get user approval after each section.
4. Do **not** write code or invoke implementation skills until the user has approved the design.
5. Write the design to `docs/plans/YYYY-MM-DD-<topic>-design.md`, then invoke **generate-plan** to create the implementation plan (LTM).

**See:** `.cursor/skills/brainstorming/SKILL.md`

---

### commit-on-complete

**When to use:** After execute-plan reports all steps complete and you want to commit with a plan-derived message; or when the user says “commit the plan” / “commit the implementation”. Execute-plan runs this automatically at completion; this skill is for reference or manual invocation.

**How to use:**

1. Read `implementation_plan.md` for **Source** (Reference) and **Scope**.
2. Build commit message: `feat: [first Scope bullet]` or `chore(plan): [Reference]`.
3. Run `git add -A` and `git commit -m "<message>"`. If not a git repo or commit fails, report and continue cleanup as needed.

**See:** `.cursor/skills/commit-on-complete/SKILL.md`

---

### workflow-diagram

**When to use:** User asks for a workflow/architecture diagram, or when execute-plan runs it automatically just before the completion commit. Updates existing diagram files when present.

**How to use:**

- Produce or update a Mermaid diagram (flowchart or sequence) of the project and its workflow.
- Default path: `docs/workflow-diagram.md` (or `docs/architecture.md`). Search for existing diagram files before creating new ones.
- Execute-plan invokes this in Completion Cleanup so the refreshed diagram is included in the commit.

**See:** `.cursor/skills/workflow-diagram/SKILL.md`

---

### verification-before-completion

**When to use:** Before claiming work is complete, fixed, or passing; before committing or creating PRs. Requires running verification commands and confirming output before making success claims.

**How to use:**

- Identify the command that proves the claim (tests, lint, build).
- Run the full command, read output and exit code, then state the claim with evidence.
- Do not use “should”, “probably”, or express satisfaction before verification. The execute-plan pre-completion gate and verifier agent embody this discipline.

**See:** `.cursor/skills/verification-before-completion/SKILL.md`

---

### test-driven-development

**When to use:** When implementing any feature or bugfix, before writing implementation code.

**How to use:**

- Write the test first; watch it fail (red); write minimal code to pass (green); refactor.
- No production code without a failing test first. In airch, align with generate-plan’s Verify sections and the test-runner agent.

**See:** `.cursor/skills/test-driven-development/SKILL.md`

---

### systematic-debugging

**When to use:** When encountering any bug, test failure, or unexpected behavior, before proposing fixes.

**How to use:**

- Complete root-cause investigation (Phase 1) before proposing fixes. No fixes without root cause. Use the four phases: Root Cause Investigation → Hypothesis → Fix and Verify → Document.

**See:** `.cursor/skills/systematic-debugging/SKILL.md`

---

### writing-skills

**When to use:** When creating or editing skills, or verifying skills work before deployment.

**How to use:**

- Apply TDD to skills: run baseline scenarios (watch agent fail without skill), write or edit the skill, verify agent complies. Complements **skill-creator** (structure/packaging). Use **verification-before-completion** before claiming a skill is ready.

**See:** `.cursor/skills/writing-skills/SKILL.md`

---

### ui-ux-pro-max

**When to use:** UI/UX design, review, or implementation (design, build, create, implement, review, fix, improve UI/UX code). Projects: website, landing page, dashboard, e-commerce, SaaS, portfolio, blog. Elements: button, modal, navbar, card, form, chart. Styles: glassmorphism, minimalism, dark mode, responsive, etc.

**How to use:**

1. **No Python or CLI required.** Use the skill as a reference: apply its rule categories (Accessibility → Touch & Interaction → … → Charts), the Quick Reference rules, and the Common Rules for Professional UI. Use the Pre-Delivery Checklist before delivering UI code.
2. **Project-specific stack:** In an airch project, read `.cursor/rules/ui-stack.mdc` if present. If it specifies a stack (e.g. `html-tailwind`), use that stack’s guidance from the skill. For Symfony or Laravel with Tailwind, use the **html-tailwind** (Tailwind-focused) sections. If no ui-stack file exists, default to `html-tailwind` for web.
3. **Available stacks** in the skill: html-tailwind (default for web), react, nextjs, vue, svelte, shadcn, etc. Match the row to the project’s UI stack.

For an optional design-system CLI (Python), see [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

**See:** `.cursor/skills/ui-ux-pro-max/SKILL.md`

---

## OpenClaw-derived skills

These skills were adapted from [OpenClaw](https://github.com/openclaw/openclaw/tree/main/skills). Use them as described; adapt paths and tools (e.g. `gh` instead of OpenClaw-specific APIs) where noted.

---

### github

**When to use:** Checking PR/CI status, creating or commenting on issues, listing PRs/issues, viewing workflow logs, or fetching issue data for generate-plan.

**How to use:**

- **Prerequisite:** [GitHub CLI](https://cli.github.com/) (`gh`) installed and authenticated (`gh auth login`).
- Use `gh pr list`, `gh pr view`, `gh pr create`, `gh issue list`, `gh issue view`, `gh run list`, `gh run view`, etc.
- For **generate-plan** with a GitHub issue: `gh issue view <number> --json title,body,labels,milestone,assignees`.
- Prefer `--repo owner/repo` when not inside the repo; use `--json` and `--jq` for structured output.

**Do not use for:** Local git (commit/push/branch), non-GitHub hosts, or cloning (use `git clone`).

**See:** `.cursor/skills/github/SKILL.md`

---

### gh-issues

**When to use:** You want a **workflow reference** for fixing multiple GitHub issues (fetch → confirm → fix each → branch → PR → handle reviews). Not a full automation; adapt to Cursor (e.g. one issue per run or subagent).

**How to use:**

1. **Fetch issues:** e.g. `gh issue list --repo owner/repo --state open --json number,title,body,labels`.
2. **Present and confirm** which issues to process.
3. **Per issue:** create branch `fix/issue-<N>`, implement fix (e.g. with generate-plan + execute-plan), test, commit, push, open PR with `gh pr create`.
4. Optionally **handle review comments:** read comments, make changes, push, reply.

In Cursor you typically run **one issue at a time**: use generate-plan with the issue body, then execute-plan; at the end create the branch and PR if desired.

**See:** `.cursor/skills/gh-issues/SKILL.md`

---

### coding-agent

**When to use:** Structuring work (scoping to a directory), deciding when to delegate to a subagent, handling long-running or background tasks, or reviewing PRs without touching the main branch.

**How to use:**

- **Scope:** Limit work to a subdirectory (e.g. “work only under `src/auth/`”) to keep context focused.
- **Delegation:** Use a subagent or separate run for large refactors or parallel features; don’t silently take over after delegating.
- **Long-running tasks:** Run commands and report when they complete or fail; or suggest the user run them in a terminal and paste results.
- **PR review:** Use a separate branch or worktree; don’t review by editing the main repo in place.

**Note:** The original OpenClaw skill targets Codex/Pi/OpenCode and PTY; in Cursor you apply these **patterns** (workdir, delegation, progress updates) to the built-in agent.

**See:** `.cursor/skills/coding-agent/SKILL.md`

---

### skill-creator

**When to use:** Designing, writing, or updating a skill (SKILL.md plus optional scripts, references, assets).

**How to use:**

1. **Understand** how the skill will be used (concrete examples).
2. **Plan** reusable pieces: scripts, reference docs, assets.
3. **Create** the skill folder and `SKILL.md` with YAML frontmatter (`name`, `description`). Description is the main trigger—include what it does and when to use it.
4. **Edit** the body (instructions in imperative form); keep SKILL.md under ~500 lines and link to reference files for detail.
5. **Iterate** after testing on real tasks.

**Principles:** Be concise; set the right degree of freedom (high/medium/low); avoid extra docs (no README/CHANGELOG in the skill).

**See:** `.cursor/skills/skill-creator/SKILL.md`

---

### summarize

**When to use:** User asks to summarize a URL/article, “what’s this link about?”, or to transcribe or summarize a video; or to summarize a long file or transcript.

**How to use:**

- **If the [summarize](https://summarize.sh) CLI is installed:**  
  `summarize "<url>"`, `summarize "/path/to/file.pdf"`, or `summarize "<youtube-url>" --youtube auto`. Use `--extract-only` for transcript only.
- **Without the CLI:** Fetch or read the URL/file in chat and produce a concise summary; for video, explain that full transcription may need the CLI or another tool.

**Optional:** Set `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, or `GEMINI_API_KEY` for the summarize CLI.

**See:** `.cursor/skills/summarize/SKILL.md`

---

### session-logs

**When to use:** User refers to an older or parent conversation, or asks “what did we decide before?” and the answer isn’t in the current thread.

**How to use:**

- **Paths:** OpenClaw uses `~/.openclaw/agents/<id>/sessions/`. In Cursor, adapt to your transcript path (e.g. `.cursor/projects/.../agent-transcripts/`). Set `LOG_DIR` to your JSONL log directory if different.
- **Queries:** Use `jq` and `rg` (ripgrep) to list sessions, extract user/assistant messages, or search for a phrase across sessions. Examples are in the skill.

**Prerequisite:** `jq` and `rg` installed if you run the suggested commands.

**See:** `.cursor/skills/session-logs/SKILL.md`

---

## Quick reference

| Skill                         | Use for                                              | Prerequisites / notes                    |
|------------------------------|------------------------------------------------------|------------------------------------------|
| **generate-plan**            | Create LTM/STM plan from task/Jira/GitHub            | None                                     |
| **execute-plan**             | Run plan steps, update state, cleanup on completion  | Plan already generated and approved       |
| **brainstorming**            | Design-first dialogue before planning                | None                                     |
| **commit-on-complete**       | Commit with plan-derived message (reference/manual)  | Execute-plan runs this at completion      |
| **workflow-diagram**         | Produce/update Mermaid workflow diagram               | Run by execute-plan before commit        |
| **verification-before-completion** | Evidence before completion claims             | None                                     |
| **test-driven-development** | Red-green-refactor for features/bugfixes             | None                                     |
| **systematic-debugging**     | Root cause before fixes                              | None                                     |
| **writing-skills**           | Create/edit skills; verify before deploy             | None                                     |
| **ui-ux-pro-max**           | UI/UX design intelligence (reference-only; stack via ui-stack.mdc) | No Python/CLI required; optional upstream CLI |
| **github**                   | PRs, issues, CI, issue body for plans                | `gh` installed and authenticated         |
| **gh-issues**                | Workflow: issues → fix → PR → reviews                 | `gh`; adapt to one issue per run         |
| **coding-agent**             | Scoping, delegation, PR review safety                 | None                                     |
| **skill-creator**            | Designing and writing skills                         | None                                     |
| **summarize**                | Summarize URLs/files/videos                          | Optional: summarize CLI                   |
| **session-logs**             | Search past conversations                            | `jq`, `rg`; adapt log path                |

---

## Adding skills to a project

- **In the airch repo:** Skills live under `.cursor/skills/`. Edit or add `SKILL.md` there.
- **In a user project:** Run `airch init` (or init with a project path). That copies the full **`resources/cursor/`** bundle into the project's `.cursor/`:
  - **skills/** — all skills listed in the Quick reference above
  - **agents/** — verifier, test-runner, workflow-diagram
  - **rules/** — development-workflow and other rules
  - **rules/** — development-workflow and other rules; when project type is detected (e.g. Node, Java, Laravel, Symfony), **only** the matching stack rule is copied as `rules/project-stack.mdc` (other stack files are not copied)

To add a **new** skill for all users, add it under `resources/cursor/skills/<skill-name>/SKILL.md` and re-run init in target projects (or copy the folder into `.cursor/skills/`).
