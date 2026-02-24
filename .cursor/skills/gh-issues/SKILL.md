---
name: gh-issues
description: "Workflow reference for fixing GitHub issues and opening PRs. Use when: batching issue fixes, automating fix→branch→PR flow, or handling PR review comments. Adapted from OpenClaw; sub-agent spawn and cron are OpenClaw-specific—use with Cursor subagents or execute-plan per issue."
---

# gh-issues — Workflow Reference (from OpenClaw)

> **Note:** This skill is adapted from [OpenClaw gh-issues](https://github.com/openclaw/openclaw/tree/main/skills/gh-issues). It describes a full workflow (fetch issues → confirm → fix each → open PR → handle reviews). OpenClaw uses `sessions_spawn`, cron, and Telegram; in Cursor you can run **one issue at a time** via execute-plan or a subagent, or use the **github** skill with `gh` for API calls.

## When to Use

- User wants to process multiple GitHub issues (fix and open PRs)
- User wants a consistent flow: fetch issues → confirm → fix → branch → PR → address review comments
- Integrating with generate-plan: issue list as input, then one plan per issue (or batch)

## Workflow Summary

1. **Parse arguments** — Repo (owner/repo), filters (--label, --limit, --assignee, --milestone), optional --dry-run.
2. **Fetch issues** — Use GitHub API or `gh issue list --json number,title,body,labels,html_url`. Filter out pull requests (issues with `pull_request` key).
3. **Present & confirm** — Show table of issues; user confirms which to process (all, list of numbers, or cancel).
4. **Pre-flight** — Clean working tree, record base branch, verify remote and token, skip issues that already have an open PR or in-progress branch.
5. **Fix each issue** — For each confirmed issue: create branch `fix/issue-{N}`, implement fix (follow execute-plan or coding-agent patterns), test, commit, push, open PR via API or `gh pr create`. In Cursor, run execute-plan per issue or invoke a subagent with the issue body.
6. **PR review handler** — After PRs are open, poll for review comments; for each PR with actionable comments, make changes, push, reply to comments. In Cursor you can do this manually or with a follow-up task per PR.

## Useful Commands (Cursor / gh)

```bash
# Fetch open issues
gh issue list --repo owner/repo --state open --json number,title,body,labels --limit 10

# View one issue (e.g. for generate-plan)
gh issue view <number> --repo owner/repo --json title,body,labels,assignees

# Check existing PRs for an issue
gh pr list --repo owner/repo --head fix/issue-42 --json number,url

# Create branch, then after fix:
gh pr create --title "fix: <title>" --body "Fixes #<number>" --repo owner/repo
```

## Adaptation to Cursor

- **One issue at a time:** Use generate-plan with the issue body, then execute-plan to implement. Optionally create branch and open PR at the end.
- **Subagents:** If your environment supports subagents, spawn one per issue with the issue text as the task; have each subagent create branch, fix, push, and open PR.
- **No cron/watch:** Run on demand; skip OpenClaw-specific watch mode and cron.

For the full OpenClaw automation (parallel sub-agents, cron, Telegram), see the [original skill](https://github.com/openclaw/openclaw/blob/main/skills/gh-issues/SKILL.md).
