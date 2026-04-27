import { ACTION, RULES } from './rules.js';

const ACTION_RANK = {
  [ACTION.ALLOW]: 0,
  [ACTION.WARN]: 1,
  [ACTION.REDACT]: 2,
  [ACTION.HUMAN_APPROVAL]: 3,
  [ACTION.BLOCK]: 4
};

export function checkPrompt(text, options = {}) {
  const input = String(text ?? '');
  const findings = collectFindings(input);
  const action = chooseAction(findings);
  const redactedText = redactPrompt(input, findings);
  return {
    action,
    blocking: action === ACTION.BLOCK,
    needsApproval: action === ACTION.HUMAN_APPROVAL,
    findingCount: findings.length,
    findings: options.includeMatches === false ? stripMatchText(findings) : findings,
    redactedText: redactedText === input ? undefined : redactedText
  };
}

export function redactPrompt(text, existingFindings) {
  let output = String(text ?? '');
  const findings = existingFindings ?? collectFindings(output);
  const redactionRules = new Map(RULES.filter((rule) => rule.replacement).map((rule) => [rule.id, rule]));

  for (const finding of findings) {
    const rule = redactionRules.get(finding.ruleId);
    if (!rule) continue;
    output = output.replace(rule.pattern, (...args) => {
      const match = args[0];
      const groups = args.slice(1, -2);
      if (rule.validator && !rule.validator(match)) return match;
      return expandReplacement(rule.replacement, groups);
    });
  }
  return output;
}

function collectFindings(input) {
  const findings = [];
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    for (const match of input.matchAll(rule.pattern)) {
      const value = match[0];
      if (rule.validator && !rule.validator(value)) continue;
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        action: rule.action,
        message: rule.message,
        index: match.index ?? 0,
        length: value.length,
        match: maskMatch(value, rule.category)
      });
    }
  }
  return findings.sort((a, b) => a.index - b.index || ACTION_RANK[b.action] - ACTION_RANK[a.action]);
}

function chooseAction(findings) {
  return findings.reduce((current, finding) => {
    return ACTION_RANK[finding.action] > ACTION_RANK[current] ? finding.action : current;
  }, ACTION.ALLOW);
}

function maskMatch(value, category) {
  if (category === 'secret' || category === 'payment') return '[SENSITIVE_MATCH]';
  if (value.length <= 8) return value;
  return `${value.slice(0, 3)}...${value.slice(-3)}`;
}

function stripMatchText(findings) {
  return findings.map(({ match, ...finding }) => finding);
}

function expandReplacement(replacement, groups) {
  return replacement.replace(/\$(\d+)/g, (_, index) => groups[Number(index) - 1] ?? '');
}
