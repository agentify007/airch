---
name: session-logs
description: Search and analyze session or conversation logs using jq and rg. Use when user references older/parent conversations or asks what was said before. Paths are environment-specific; adapt to your setup.
---

# session-logs

> **Note:** This skill is adapted from [OpenClaw session-logs](https://github.com/openclaw/openclaw/tree/main/skills/session-logs). OpenClaw stores logs under `~/.openclaw/agents/<agentId>/sessions/`. Adapt the paths below to your environment (e.g. Cursor agent transcripts, or your own JSONL logs).

Search conversation history stored in session JSONL files. Use when the user asks about prior chats, parent conversations, or historical context that isn’t in the current thread.

## Trigger

- User asks about prior chats or parent conversations
- User asks “what did we decide before?” or “what was the error in the last run?”

## Location (Adapt to Your Environment)

- **OpenClaw:** `~/.openclaw/agents/<agentId>/sessions/`
- **Cursor:** Agent transcripts may live in `.cursor/projects/.../agent-transcripts/` or similar; check your Cursor docs for the exact path and format.
- **Custom:** If you keep JSONL logs elsewhere, set LOG_DIR to that path.

## Structure (Typical JSONL)

Each `.jsonl` file has messages with:

- `type`: `"session"` (metadata) or `"message"`
- `timestamp`: ISO timestamp
- `message.role`: `"user"`, `"assistant"`, or `"toolResult"`
- `message.content[]`: text, thinking, or tool calls (filter `type=="text"` for readable content)

## Common Queries (with jq and rg)

**List sessions by date and size:**

```bash
for f in $LOG_DIR/*.jsonl; do
  date=$(head -1 "$f" | jq -r '.timestamp' | cut -dT -f1)
  size=$(ls -lh "$f" | awk '{print $5}')
  echo "$date $size $(basename $f)"
done | sort -r
```

**Extract user messages from a session:**

```bash
jq -r 'select(.message.role == "user") | .message.content[]? | select(.type == "text") | .text' <session>.jsonl
```

**Search for keyword in assistant responses:**

```bash
jq -r 'select(.message.role == "assistant") | .message.content[]? | select(.type == "text") | .text' <session>.jsonl | rg -i "keyword"
```

**Search across all sessions for a phrase:**

```bash
rg -l "phrase" $LOG_DIR/*.jsonl
```

**Text-only (low noise):**

```bash
jq -r 'select(.type=="message") | .message.content[]? | select(.type=="text") | .text' <session>.jsonl | rg 'keyword'
```

## Tips

- JSONL = one JSON object per line; use `head`/`tail` on large files
- If your logs use a different schema, adjust the `jq` filters to match
