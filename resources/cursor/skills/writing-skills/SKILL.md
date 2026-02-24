---
name: writing-skills
description: Use when creating or editing skills, or verifying skills work before deployment
---

# Writing Skills

## Overview

**Writing skills is test-driven development applied to process documentation.**

You write test cases (pressure scenarios or baseline runs), watch them fail (baseline behavior without the skill), write the skill (documentation), watch tests pass (agents comply), and refactor (close loopholes).

**Core principle:** If you didn't watch an agent fail without the skill, you don't know if the skill teaches the right thing.

This skill complements **skill-creator** (structure and packaging). Here we focus on TDD for skills, verify-before-deploy, and anatomy. Use **test-driven-development** for the RED-GREEN-REFACTOR cycle; use **verification-before-completion** before claiming a skill is ready.

## What is a Skill?

A **skill** is a reference guide for proven techniques, patterns, or tools. Skills help agents find and apply effective approaches.

**Skills are:** Reusable techniques, patterns, tools, reference guides.

**Skills are NOT:** Narratives about how you solved a problem once.

## TDD Mapping for Skills

| TDD Concept | Skill Creation |
|-------------|----------------|
| **Test case** | Pressure scenario or baseline run |
| **Production code** | Skill document (SKILL.md) |
| **Test fails (RED)** | Agent violates rule without skill (baseline) |
| **Test passes (GREEN)** | Agent complies with skill present |
| **Refactor** | Close loopholes while maintaining compliance |
| **Write test first** | Run baseline scenario BEFORE writing skill |
| **Watch it fail** | Document exact rationalizations agent uses |
| **Minimal code** | Write skill addressing those specific violations |
| **Watch it pass** | Verify agent now complies |

The entire skill creation process follows RED-GREEN-REFACTOR.

## When to Create a Skill

**Create when:**
- Technique wasn't intuitively obvious
- You'd reference this again across projects
- Pattern applies broadly (not project-specific)
- Others would benefit

**Don't create for:**
- One-off solutions
- Standard practices well-documented elsewhere
- Project-specific conventions (put in project rules)
- Mechanical constraints (automate with tooling when possible)

## Anatomy of a Skill

```
skill-name/
├── SKILL.md (required)
│   ├── YAML frontmatter: name, description (required)
│   └── Markdown instructions
└── Optional: supporting-file.md, scripts/, references/
```

- **Frontmatter:** `name` and `description` are required. Description = when to use (triggering conditions), not a summary of the workflow.
- **Body:** Instructions and guidance. Keep concise; link to reference files for detail.
- **Supporting files:** Only for heavy reference (100+ lines) or reusable tools.

## SKILL.md Structure

**Frontmatter (YAML):**
- `name`: Letters, numbers, hyphens only.
- `description`: Third-person. Start with "Use when..." and describe **only** triggering conditions. **Do not** summarize the skill's process or workflow in the description—that causes agents to follow the description instead of reading the full skill.

```yaml
# ❌ BAD: Summarizes workflow
description: Use for TDD - write test first, watch it fail, write minimal code, refactor

# ✅ GOOD: Triggering conditions only
description: Use when implementing any feature or bugfix, before writing implementation code
```

## Claude Search Optimization (CSO)

**Description = When to Use, NOT What the Skill Does.** Use concrete triggers and symptoms. Never summarize the workflow in the description.

**Keyword coverage:** Include words agents would search for (error messages, symptoms, tools).

**Naming:** Active voice, verb-first (e.g. `condition-based-waiting`, `writing-skills`).

**Cross-referencing other skills:** Use skill name only, e.g. "Use **test-driven-development** for the cycle" or "Use **verification-before-completion** before claiming complete." Do not force-load files with @ unless necessary.

## The Iron Law (Same as TDD)

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

Applies to **new** skills and **edits** to existing skills. Write skill before testing? Delete it. Start over. Same principles as the **test-driven-development** skill; apply them to documentation.

**No exceptions:** Not for "simple additions," "just adding a section," or "documentation updates." Don't keep untested changes as "reference."

## Verify Skills Before Deployment

**Before deploying or committing a skill:**
- Run baseline (RED): scenario WITHOUT skill → document failures and rationalizations.
- Run with skill (GREEN): same scenario WITH skill → verify compliance.
- Refactor: add explicit counters for any new rationalizations; re-test until bulletproof.

Deploying untested skills = deploying untested code. Test before deploying. No exceptions.

## Testing Skill Types

- **Discipline skills** (e.g. TDD, verification-before-completion): Test with pressure scenarios; success = agent follows rule under stress.
- **Technique skills** (e.g. root-cause-tracing): Test application scenarios; success = agent applies technique correctly.
- **Reference skills:** Test retrieval and application; success = agent finds and uses information correctly.

## Bulletproofing Against Rationalization

- **Close every loophole explicitly** — Forbid specific workarounds, not just the rule.
- **Address "spirit vs letter"** — Add: "Violating the letter is violating the spirit."
- **Build rationalization table** — Capture excuses from baseline testing; add Reality column.
- **Red flags list** — Make it easy to self-check when rationalizing.

## Common Rationalizations for Skipping Testing

| Excuse | Reality |
|--------|---------|
| "Skill is obviously clear" | Clear to you ≠ clear to other agents. Test it. |
| "It's just a reference" | References can have gaps. Test retrieval. |
| "Testing is overkill" | Untested skills have issues. Always. |
| "I'll test if problems emerge" | Test BEFORE deploying. |
| "No time to test" | Deploying untested skill wastes more time fixing it later. |

**All of these mean: Test before deploying. No exceptions.**

## Skill Creation Checklist (TDD Adapted)

**RED Phase:**
- [ ] Create pressure or baseline scenarios
- [ ] Run WITHOUT skill — document baseline behavior verbatim
- [ ] Identify patterns in rationalizations/failures

**GREEN Phase:**
- [ ] YAML frontmatter: name, description (Use when...; no workflow summary)
- [ ] Description in third person; keywords for search
- [ ] Address specific baseline failures; one strong example
- [ ] Run WITH skill — verify agents comply

**REFACTOR Phase:**
- [ ] Identify new rationalizations from testing
- [ ] Add explicit counters; build rationalization table
- [ ] Create red flags list; re-test until bulletproof

**Deployment:**
- [ ] Verify skill works (RED-GREEN-REFACTOR completed)
- [ ] Commit and push (if applicable)

## Anti-Patterns

- **Narrative example** — "In session X we found..." Too specific; not reusable.
- **Multi-language dilution** — One excellent example beats many mediocre ones.
- **Code in flowcharts** — Use markdown for code; flowcharts for decisions only.
- **Generic labels** — step1, helper2; use semantic names.

## The Bottom Line

**Creating skills IS TDD for process documentation.**

Same Iron Law: No skill without failing test first. Same cycle: RED (baseline) → GREEN (write skill) → REFACTOR (close loopholes). Same benefits: Better quality, fewer surprises, bulletproof results.

This skill complements **skill-creator**. Use **test-driven-development** and **verification-before-completion** when writing or verifying skills.
