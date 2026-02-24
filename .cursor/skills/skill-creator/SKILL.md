---
name: skill-creator
description: Create or update AgentSkills. Use when designing, structuring, or packaging skills with scripts, references, and assets.
---

# Skill Creator

Guidance for creating effective skills. Adapted from [OpenClaw skill-creator](https://github.com/openclaw/openclaw/tree/main/skills/skill-creator).

## About Skills

Skills are modular packages that extend the agent’s capabilities with specialized knowledge, workflows, and tools. They provide:

1. **Specialized workflows** — Multi-step procedures for specific domains
2. **Tool integrations** — Instructions for working with specific file formats or APIs
3. **Domain expertise** — Company-specific knowledge, schemas, business logic
4. **Bundled resources** — Scripts, references, and assets for complex tasks

## Core Principles

### Concise is Key

Challenge each piece of information: “Does the agent really need this?” Prefer concise examples over long explanations.

### Set Appropriate Degrees of Freedom

- **High freedom (text instructions):** Multiple valid approaches, context-dependent decisions
- **Medium freedom (pseudocode or parameterized scripts):** Preferred pattern exists, some variation OK
- **Low freedom (specific scripts, few parameters):** Fragile operations, consistency critical

### Anatomy of a Skill

```
skill-name/
├── SKILL.md (required)
│   ├── YAML frontmatter: name, description (required)
│   └── Markdown instructions
└── Optional: scripts/, references/, assets/
```

- **Frontmatter:** `name` and `description` are required. The description is the main trigger—include what the skill does and when to use it.
- **Body:** Instructions and guidance. Keep under ~500 lines; link to reference files for detail.
- **Scripts:** Executable code for deterministic or repeated tasks
- **References:** Documentation loaded when needed (schemas, API docs, policies)
- **Assets:** Templates, images, boilerplate used in output

### What NOT to Include

Do not add README.md, INSTALLATION_GUIDE.md, CHANGELOG.md, or other auxiliary docs. The skill should contain only what an agent needs to do the job.

## Skill Creation Process

1. **Understand** — Concrete examples of how the skill will be used
2. **Plan** — Identify scripts, references, and assets that would help
3. **Initialize** — Create skill folder and SKILL.md with frontmatter
4. **Edit** — Implement resources and write instructions (imperative form)
5. **Iterate** — Test on real tasks and refine

### Naming

- Lowercase, hyphens; under 64 characters
- Verb-led phrases (e.g. `plan-mode`, `gh-address-comments`)

### Progressive Disclosure

- Keep SKILL.md to essentials; link to reference files for deep dives
- For multiple variants/frameworks, keep core workflow in SKILL.md and put variant-specific content in references

For the full OpenClaw version (init_skill.py, package_skill.py, validation), see the [original skill](https://github.com/openclaw/openclaw/blob/main/skills/skill-creator/SKILL.md).
