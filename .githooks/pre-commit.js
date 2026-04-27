#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { checkPrompt } from '../src/policy.js';
import { getPromptAdvice } from '../src/advice.js';

const CHECK_EXTENSIONS = new Set(['.md', '.prompt', '.json', '.yaml', '.yml']);
const CHECK_NAMES = new Set(['.env.example']);
const ADVICE_EXTENSIONS = new Set(['.md', '.prompt']);

const files = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => CHECK_EXTENSIONS.has(extname(file).toLowerCase()) || CHECK_NAMES.has(file));

let blocked = false;

for (const file of files) {
  const path = resolve(file);
  if (!existsSync(path)) continue;
  const text = readFileSync(path, 'utf8');
  const policy = checkPrompt(text, { includeMatches: false });
  const shouldPrintAdvice = ADVICE_EXTENSIONS.has(extname(file).toLowerCase());
  const advice = shouldPrintAdvice ? getPromptAdvice(text) : { advice: [] };

  if (policy.blocking) {
    blocked = true;
    process.stderr.write(`prompt-guard blocked ${file}: ${policy.action}\n`);
    for (const finding of policy.findings) {
      process.stderr.write(`  - ${finding.ruleId}: ${finding.message}\n`);
    }
  } else if (policy.findingCount > 0) {
    process.stderr.write(`prompt-guard warning ${file}: ${policy.action}\n`);
  }

  for (const item of advice.advice) {
    process.stderr.write(`prompt-guard advice ${file}: ${item.message} ${item.suggestion}\n`);
  }
}

if (blocked) {
  process.stderr.write('Commit blocked by prompt-guard hard-risk findings.\n');
  process.exit(1);
}
