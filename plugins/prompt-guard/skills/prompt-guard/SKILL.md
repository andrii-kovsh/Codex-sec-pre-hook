---
name: prompt-guard
description: Use before risky Codex actions or when a user asks to check a prompt for secrets, prompt injection, data leakage, people-risk wording, or non-blocking prompt-quality advice.
---

# Prompt Guard

Use the local CLI at `G:\Stuff\repos\prompt-guard` before risky actions, outbound content, irreversible account/payment/personal-data changes, or when explicitly asked to inspect a prompt.

## Commands

Run from `G:\Stuff\repos\prompt-guard`:

```powershell
node src/cli.js check --text "<prompt>" --json
node src/cli.js check --file "C:\path\prompt.md" --json
node src/cli.js redact --file "C:\path\prompt.md"
node src/cli.js advice --text "<prompt>" --json
```

## Policy

- `block`: stop and report exact blocker.
- `human_approval`: do not execute irreversible or sensitive action until the user confirms.
- `redact`: use the redacted version for any outbound path.
- `warn`: surface the warning, but do not block unless the action itself is risky.
- `allow`: proceed.

## Advice

Prompt advice is advisory only. It must never block execution by itself. Use it to suggest clearer goal, scope, inputs, outputs, acceptance criteria, constraints, or evidence format.
