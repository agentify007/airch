---
name: summarize
description: Summarize or extract text from URLs, podcasts, and local files. Use when user asks to summarize a link/article, transcribe a video, or extract content from a URL or file. Requires the summarize CLI if used (optional).
---

# Summarize

> **Note:** This skill is adapted from [OpenClaw summarize](https://github.com/openclaw/openclaw/tree/main/skills/summarize). It uses the [summarize](https://summarize.sh) CLI. If the CLI is not installed, you can still summarize content by reading the URL or file and producing a summary in chat.

## When to Use

- “Summarize this URL/article”
- “What’s this link/video about?”
- “Transcribe this YouTube/video” (best-effort; summarize CLI supports `--youtube auto`)
- User provides a long document or transcript and wants a summary

## If summarize CLI Is Available

```bash
summarize "https://example.com" --model google/gemini-3-flash-preview
summarize "/path/to/file.pdf" --model google/gemini-3-flash-preview
summarize "https://youtu.be/..." --youtube auto
```

**YouTube transcript only:**

```bash
summarize "https://youtu.be/..." --youtube auto --extract-only
```

**Useful flags:** `--length short|medium|long`, `--json`, `--extract-only`, `--firecrawl auto|off|always`

**Model / API keys:** Set `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, or `XAI_API_KEY` as needed.

## Without the CLI

- For URLs: fetch or read the page content (if possible) and write a concise summary in chat.
- For local files: read the file and summarize.
- For “transcribe video”: explain that full transcription may require the summarize CLI or another tool; offer to summarize based on available description or transcript.
