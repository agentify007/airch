# Superpowers Skills Evaluation for airch

Evaluation of each [obra/superpowers](https://github.com/obra/superpowers/tree/main/skills) skill against airch's workflow (generate-plan, execute-plan, LTM/STM, verifier, test-runner, commit-on-complete). Source: `resources/superpowers-skills/`.

---

## Per-skill evaluation

### brainstorming

- **What it does:** Explores user intent, requirements, and design before implementation; hard gate against coding until design is approved.
- **airch comparison:** generate-plan gathers context and produces a plan; it does not enforce a separate “design approval” dialogue. Brainstorming is more conversational and design-first.
- **Recommendation:** **reference only** — airch’s plan-first flow is different; useful as reference for projects that want explicit design approval before planning.

### dispatching-parallel-agents

- **What it does:** Dispatches one agent per independent problem (e.g. multiple failing tests in different areas); work in parallel when no shared state.
- **airch comparison:** execute-plan already supports parallel batches (same phase, no shared deliverables, marked or inferred).
- **Recommendation:** **skip** — airch’s parallel execution criteria and batch handling cover this; no need to duplicate.

### executing-plans

- **What it does:** Load plan, execute in batches (e.g. first 3 tasks), report for review between batches; requires using-git-worktrees and finishing-a-development-branch.
- **airch comparison:** execute-plan uses LTM/STM, phase-level checkpoints, and continuous execution within a phase; more structured than superpowers’ batch model.
- **Recommendation:** **reference only** — different execution model; airch’s execute-plan is the source of truth.

### finishing-a-development-branch

- **What it does:** Verify tests → present options (merge, PR, cleanup) → execute choice; guides completion of development work.
- **airch comparison:** commit-on-complete commits with a message from the plan and runs workflow-diagram; no “present options” step.
- **Recommendation:** **adapt and adopt** — adopt the “verify then present options” idea to enrich commit-on-complete or a dedicated “finish” step; adapt to LTM/STM and airch’s single-branch flow.

### receiving-code-review

- **What it does:** When receiving review feedback: verify before implementing, ask before assuming, technical correctness over social comfort.
- **airch comparison:** No dedicated code-review reception skill or agent.
- **Recommendation:** **reference only** — valuable for PR workflows; adopt only if airch adds explicit “receiving code review” support.

### requesting-code-review

- **What it does:** Request review after tasks or before merge; dispatches a code-reviewer subagent.
- **airch comparison:** No “request review” step in execute-plan; verifier validates against plan, not human review.
- **Recommendation:** **reference only** — adopt if airch later adds “request human/PR review” as a step.

### subagent-driven-development

- **What it does:** Execute plan by dispatching a fresh subagent per task, with spec compliance then code quality review after each.
- **airch comparison:** execute-plan can run parallel batches via subagents; no mandated “fresh subagent per task” or two-stage review.
- **Recommendation:** **reference only** — optional pattern for how to run steps; airch’s model is already defined in execute-plan.

### systematic-debugging

- **What it does:** Four phases: root cause investigation → pattern analysis → hypothesis and testing → implementation. “No fixes without root cause first”; references test-driven-development and verification-before-completion.
- **airch comparison:** airch has a bug-fix workflow and test-runner but no dedicated debugging discipline skill.
- **Recommendation:** **adapt and adopt** — high value; no equivalent in airch. Adapt: point “superpowers:” refs to airch’s test-runner and verification skill; keep the four-phase process and iron law.

### test-driven-development

- **What it does:** Write test first, watch it fail, minimal code to pass; red-green-refactor; “if you didn’t watch it fail, you don’t know it tests the right thing.”
- **airch comparison:** generate-plan can include TDD-style steps; test-runner runs tests; no dedicated TDD skill.
- **Recommendation:** **adapt and adopt** — strengthens plan steps and test-runner usage; adapt: remove superpowers-specific refs, align with LTM verification steps.

### using-git-worktrees

- **What it does:** Creates isolated git worktrees with directory selection and safety checks; use before feature work or executing plans.
- **airch comparison:** airch does not mandate worktrees; execution happens in the current workspace.
- **Recommendation:** **skip** (or reference only) — optional for users who want isolation; not part of core airch workflow.

### using-superpowers

- **What it does:** Meta-skill: how to find and use skills; “invoke skill before any response if it might apply.”
- **airch comparison:** Cursor uses rules and skill descriptions; no equivalent meta-skill in airch.
- **Recommendation:** **skip** — Cursor’s skill discovery is different; not directly applicable.

### verification-before-completion

- **What it does:** No completion claims without fresh verification evidence; gate: identify command → run → read output → verify → then claim. Tables for tests, linter, build, regression.
- **airch comparison:** execute-plan’s pre-completion gate runs test and lint before completion; verifier agent checks work. This skill makes the discipline explicit and universal.
- **Recommendation:** **adapt and adopt** — aligns with pre-completion gate and verifier; adopt “evidence before claims” and gate function; adapt: replace “superpowers:” with execute-plan pre-completion gate and verifier.

### writing-plans

- **What it does:** Write comprehensive, bite-sized implementation plans (exact paths, code snippets, commands, expected output); save to `docs/plans/`; hand off to executing-plans or subagent-driven-development.
- **airch comparison:** generate-plan produces implementation_plan.md (LTM) with phases, steps, deliverables, verify; bug/feature classification and project-environment detection.
- **Recommendation:** **reference only** — airch’s generate-plan is the source of truth; writing-plans is a useful style reference (bite-sized steps, exact commands).

### writing-skills

- **What it does:** Creating/editing skills and verifying they work; TDD for process docs; anatomy of a skill, frontmatter, scripts/references.
- **airch comparison:** skill-creator covers structure and packaging of skills; writing-skills adds rigor (e.g. verify before deployment) and more detail.
- **Recommendation:** **adapt and adopt** — complements skill-creator; adapt: remove superpowers-specific refs, keep anatomy and “verify skills” guidance.

---

## Prioritized shortlist for integration

Skills recommended for integration into airch, in order, with adaptation notes:

1. **verification-before-completion** — Add as `.cursor/skills/verification-before-completion/SKILL.md`. Keep the iron law, gate function, and evidence-before-claims rules. Replace any “superpowers:” references with execute-plan’s pre-completion gate and the verifier agent. Description: use when about to claim work complete, before committing or completing a plan step.

2. **systematic-debugging** — Add as `.cursor/skills/systematic-debugging/SKILL.md` (and supporting files e.g. root-cause-tracing.md if present). Keep the four-phase process and “no fixes without root cause.” Replace “superpowers:test-driven-development” and “superpowers:verification-before-completion” with airch’s test-runner and verification-before-completion skill (once added). Description: use when encountering bugs, test failures, or unexpected behavior, before proposing fixes.

3. **test-driven-development** — Add as `.cursor/skills/test-driven-development/SKILL.md`. Remove superpowers cross-refs; align with generate-plan’s verify steps and test-runner. Description: use when implementing any feature or bugfix, before writing implementation code.

4. **writing-skills** — Add as `.cursor/skills/writing-skills/SKILL.md` (and key references if needed). Complement skill-creator; remove superpowers-specific refs; keep “verify skills before deployment” and anatomy. Description: use when creating or editing skills, or verifying skills work.

5. **finishing-a-development-branch** — Optional. Ideas to merge into commit-on-complete or a short “finish” section in execute-plan: verify tests, present options (commit, PR, cleanup), then execute. Adapt to LTM/STM and single-branch flow; no separate skill file required unless we want a dedicated skill.

---

## Summary table

| Skill | Recommendation |
|-------|----------------|
| brainstorming | reference only |
| dispatching-parallel-agents | skip |
| executing-plans | reference only |
| finishing-a-development-branch | adapt and adopt (optional; enrich commit-on-complete) |
| receiving-code-review | reference only |
| requesting-code-review | reference only |
| subagent-driven-development | reference only |
| systematic-debugging | adapt and adopt |
| test-driven-development | adapt and adopt |
| using-git-worktrees | skip |
| using-superpowers | skip |
| verification-before-completion | adapt and adopt |
| writing-plans | reference only |
| writing-skills | adapt and adopt |

---

## Integrated skills (Phase 3)

The following superpowers skills are integrated into airch and where they live:

- **verification-before-completion** — `.cursor/skills/verification-before-completion/SKILL.md`. Adapted with one sentence linking to execute-plan pre-completion gate and verifier agent; iron law and gate function unchanged.
- **systematic-debugging** — `.cursor/skills/systematic-debugging/SKILL.md`, plus supporting docs: `root-cause-tracing.md`, `defense-in-depth.md`, `condition-based-waiting.md`. Adapted: refs point to test-runner, verification-before-completion, and test-driven-development (airch skills).
- **test-driven-development** — `.cursor/skills/test-driven-development/SKILL.md` (and `testing-anti-patterns.md`). Adapted to generate-plan Verify steps and test-runner; no superpowers refs.
- **writing-skills** — `.cursor/skills/writing-skills/SKILL.md`. Complements skill-creator; verify-before-deploy and anatomy; airch cross-refs only (test-driven-development, verification-before-completion, skill-creator).
- **finishing-a-development-branch** — Ideas merged into commit-on-complete and execute-plan: verify tests, present options (commit, push/PR, keep as-is, discard), then execute choice. Single-branch flow; no separate skill file.

### Optional skills

- **brainstorming** — `.cursor/skills/brainstorming/SKILL.md` (and `resources/cursor/skills/brainstorming/SKILL.md`). Available for projects that want explicit design approval before planning; explores user intent, requirements, and design via dialogue, then hands off to generate-plan to create the implementation plan (LTM).
