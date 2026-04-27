#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { checkPrompt, redactPrompt } from './policy.js';
import { getPromptAdvice } from './advice.js';

const DEFAULT_EVIDENCE_DIR = 'G:\\Stuff\\musor\\prompt-guard\\evidence';

function main(argv) {
  const [command, ...rest] = argv;
  const args = parseArgs(rest);

  if (!command || args.help) {
    printHelp();
    return 0;
  }

  if (!['check', 'redact', 'advice'].includes(command)) {
    throw new Error(`Unknown command: ${command}`);
  }

  const text = readInput(args);
  let payload;

  if (command === 'check') {
    const policy = checkPrompt(text);
    const advice = args.noAdvice ? undefined : getPromptAdvice(text);
    payload = {
      ok: !policy.blocking,
      command,
      policy,
      advice
    };
  }

  if (command === 'redact') {
    payload = {
      ok: true,
      command,
      redactedText: redactPrompt(text)
    };
  }

  if (command === 'advice') {
    payload = {
      ok: true,
      command,
      advice: getPromptAdvice(text)
    };
  }

  if (args.out) writeJson(args.out, payload);
  if (args.json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    printHuman(payload);
  }

  return payload.policy?.blocking ? 2 : 0;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--text') args.text = argv[++i] ?? '';
    else if (arg === '--file') args.file = argv[++i];
    else if (arg === '--out') args.out = argv[++i];
    else if (arg === '--json') args.json = true;
    else if (arg === '--no-advice') args.noAdvice = true;
    else if (arg === '--help' || arg === '-h') args.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

function readInput(args) {
  if (args.text !== undefined && args.file) throw new Error('Use either --text or --file, not both.');
  if (args.text !== undefined) return args.text;
  if (args.file) return readFileSync(resolve(args.file), 'utf8');
  if (!process.stdin.isTTY) return readFileSync(0, 'utf8');
  throw new Error('Missing input. Use --text, --file, or pipe stdin.');
}

function writeJson(path, payload) {
  const target = resolve(path || DEFAULT_EVIDENCE_DIR);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

function printHuman(payload) {
  if (payload.command === 'redact') {
    process.stdout.write(`${payload.redactedText}\n`);
    return;
  }

  if (payload.policy) {
    process.stdout.write(`Policy: ${payload.policy.action}\n`);
    for (const finding of payload.policy.findings) {
      process.stdout.write(`- [${finding.severity}] ${finding.ruleId}: ${finding.message}\n`);
    }
    if (payload.policy.redactedText) process.stdout.write('Redacted text available in JSON output.\n');
  }

  const advice = payload.advice?.advice ?? payload.advice?.advice?.advice ?? [];
  if (payload.advice?.adviceCount === 0) process.stdout.write('Advice: none\n');
  for (const item of advice) {
    process.stdout.write(`- [advice] ${item.message} ${item.suggestion}\n`);
  }
}

function printHelp() {
  process.stdout.write(`prompt-guard

Usage:
  prompt-guard check --text "..."
  prompt-guard check --file prompt.md --json
  prompt-guard redact --file prompt.md
  prompt-guard advice --text "..."

Options:
  --json          Print JSON for integrations.
  --out <file>    Write JSON report to a file.
  --no-advice     Run policy check without advisory suggestions.
`);
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  process.stderr.write(`prompt-guard: ${error.message}\n`);
  process.exitCode = 1;
}
