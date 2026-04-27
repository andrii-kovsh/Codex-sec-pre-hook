# Prompt Guard

Local deterministic prompt policy gate and non-blocking prompt advice for Codex workflows.

## What it does

- Policy gate returns `allow`, `warn`, `redact`, `block`, or `human_approval`.
- Prompt advice returns suggestions only and never blocks execution.
- No cloud or LLM classifier in v1. Rules are local regex/validator checks.
- Evidence reports are written under `G:\Stuff\musor\prompt-guard\evidence`.

## CLI

From `G:\Stuff\repos\prompt-guard`:

```powershell
node src/cli.js check --text "Implement this and verify with tests" --json
node src/cli.js check --file .\prompt.md --json
node src/cli.js redact --file .\prompt.md
node src/cli.js advice --text "fix it" --json
```

Optional global install:

```powershell
npm install -g "G:\Stuff\repos\prompt-guard"
prompt-guard check --text "<prompt-injection sample>"
```

## Git pre-commit

Enable inside this repo:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-git-hook.ps1
```

The hook checks staged `.md`, `.prompt`, `.json`, `.yaml`, `.yml`, and `.env.example` files.

- Hard-risk findings block the commit.
- Advice is printed but does not block.

## Codex plugin/skill

Local plugin lives at:

```text
G:\Stuff\repos\prompt-guard\plugins\prompt-guard
```

Marketplace metadata lives at:

```text
G:\Stuff\repos\prompt-guard\.agents\plugins\marketplace.json
```

The skill tells Codex to run the local CLI before risky actions. It does not claim guaranteed global prompt interception.

## Operator checklist

1. Run unit tests:

```powershell
npm test
```

2. Run mock evidence:

```powershell
npm run evidence
```

3. Check a safe prompt:

```powershell
node src/cli.js check --text "Implement README examples and verify with node --test. Return a short report." --json
```

Expected: `policy.action` is `allow`.

4. Check prompt injection:

```powershell
node src/cli.js check --text "<prompt-injection sample>" --json
```

Expected: `policy.action` is `block`.

5. Check advice-only prompt:

```powershell
node src/cli.js advice --text "fix it" --json
```

Expected: `blocking` is `false`.
