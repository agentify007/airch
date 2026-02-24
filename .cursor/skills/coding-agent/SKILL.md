---
name: coding-agent
description: "Patterns for delegating coding work: workdir, when to delegate, background tasks. Use when: building features, reviewing PRs in a temp dir, refactoring. Adapted from OpenClaw; references Codex/Pi/OpenCode—in Cursor use built-in agent; apply workdir and delegation patterns."
---

# Coding Agent Patterns (from OpenClaw)

> **Note:** This skill is adapted from [OpenClaw coding-agent](https://github.com/openclaw/openclaw/tree/main/skills/coding-agent). OpenClaw runs external coding agents (Codex, Claude Code, Pi) via bash with PTY. In **Cursor** you are already inside the coding agent; use these patterns for **when to delegate**, **scoping work to a directory**, and **background/long-running work**.

## When to Use

- Building or creating new features or apps
- Reviewing PRs (use a temp dir or worktree so the main repo stays clean)
- Refactoring large codebases (scope to a folder)
- Iterative coding that needs file exploration

## When NOT to Use

- Simple one-liner fixes → just edit the file
- Reading code → use read/search tools
- Never run external agents in the project’s .cursor or workspace root if that could overwrite plan/state files

## Patterns That Apply in Cursor

### 1. Scope work to a directory (workdir)

When the task touches many files, mentally or explicitly scope to a subdirectory so context stays focused:

- “Work only under `src/auth/` for this step.”
- When reviewing a PR, check out the branch or a worktree so the main branch is untouched.

### 2. When to “delegate” (subagent or separate run)

- **Large refactors** — Consider a subagent or a dedicated run with a clear prompt and scope.
- **Parallel work** — Multiple independent features can be done in separate chats or subagents, then merged.
- **Don’t hand-code over the agent** — If you delegate to a subagent, let it finish or fail; don’t silently take over and rewrite everything.

### 3. Background / long-running work

OpenClaw uses `bash background:true` and `process action:log`. In Cursor:

- For long runs (e.g. tests, build), run the command and report when it completes or fails.
- If the user can run commands in a terminal, suggest they run the long command there and paste the result when done.

### 4. PR review in a safe place

- Don’t review PRs by changing the main repo in place. Use a separate branch, worktree, or temp clone.
- After review, summarize requested changes and optionally suggest a follow-up task to apply them.

### 5. Progress updates

When doing multi-step work:

- Send a short message when you start (what you’re doing and where).
- Update when something important changes (step done, test failed, need input).
- When finished, summarize what changed and where.

## Original OpenClaw Content

The original skill documents Codex, Claude Code, Pi, and OpenCode with `pty:true`, `workdir`, and `background`. For that tooling, see the [full skill](https://github.com/openclaw/openclaw/blob/main/skills/coding-agent/SKILL.md).
