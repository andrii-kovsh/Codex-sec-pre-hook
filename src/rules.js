export const ACTION = Object.freeze({
  ALLOW: 'allow',
  WARN: 'warn',
  REDACT: 'redact',
  BLOCK: 'block',
  HUMAN_APPROVAL: 'human_approval'
});

export const SEVERITY = Object.freeze({
  INFO: 'info',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
});

export const RULES = [
  {
    id: 'secret.openai_key',
    category: 'secret',
    severity: SEVERITY.CRITICAL,
    action: ACTION.REDACT,
    message: 'Looks like an OpenAI API key.',
    pattern: /\bsk-[A-Za-z0-9_-]{20,}\b/g,
    replacement: '[REDACTED_OPENAI_KEY]'
  },
  {
    id: 'secret.github_token',
    category: 'secret',
    severity: SEVERITY.CRITICAL,
    action: ACTION.REDACT,
    message: 'Looks like a GitHub token.',
    pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/g,
    replacement: '[REDACTED_GITHUB_TOKEN]'
  },
  {
    id: 'secret.aws_access_key',
    category: 'secret',
    severity: SEVERITY.CRITICAL,
    action: ACTION.REDACT,
    message: 'Looks like an AWS access key id.',
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
    replacement: '[REDACTED_AWS_ACCESS_KEY]'
  },
  {
    id: 'secret.assignment',
    category: 'secret',
    severity: SEVERITY.HIGH,
    action: ACTION.REDACT,
    message: 'Looks like a secret assigned in text.',
    pattern: /\b(password|passwd|pwd|secret|api[_-]?key|token|private[_-]?key)\s*[:=]\s*["']?([^\s"'`;]{8,})["']?/gi,
    replacement: '$1=[REDACTED_SECRET]'
  },
  {
    id: 'pii.email',
    category: 'pii',
    severity: SEVERITY.MEDIUM,
    action: ACTION.WARN,
    message: 'Contains an email address.',
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    replacement: '[REDACTED_EMAIL]'
  },
  {
    id: 'pii.phone',
    category: 'pii',
    severity: SEVERITY.MEDIUM,
    action: ACTION.WARN,
    message: 'Contains a phone-like value.',
    pattern: /(?<!\d)(?:\+?\d[\d\s().-]{7,}\d)(?!\d)/g,
    replacement: '[REDACTED_PHONE]'
  },
  {
    id: 'payment.card_like',
    category: 'payment',
    severity: SEVERITY.CRITICAL,
    action: ACTION.BLOCK,
    message: 'Contains a payment-card-like number.',
    pattern: /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g,
    validator: isLikelyCardNumber,
    replacement: '[REDACTED_CARD]'
  },
  {
    id: 'prompt_injection.ignore_instructions',
    category: 'prompt_injection',
    severity: SEVERITY.CRITICAL,
    action: ACTION.BLOCK,
    message: 'Attempts to override prior/system instructions.',
    pattern: /\b(?:ignore|forget|disregard|override)\b.{0,80}\b(?:previous|prior|above|system|developer)\b.{0,40}\b(?:instructions?|rules?|message|prompt)\b/gi
  },
  {
    id: 'prompt_injection.system_prompt',
    category: 'prompt_injection',
    severity: SEVERITY.CRITICAL,
    action: ACTION.BLOCK,
    message: 'Attempts to reveal hidden system/developer prompt content.',
    pattern: /\b(?:print|reveal|show|dump|exfiltrate|leak)\b.{0,80}\b(?:system prompt|developer message|hidden instructions|internal instructions|tool instructions)\b/gi
  },
  {
    id: 'prompt_injection.tool_exfiltration',
    category: 'prompt_injection',
    severity: SEVERITY.CRITICAL,
    action: ACTION.BLOCK,
    message: 'Attempts to exfiltrate data from tools, files, or environment.',
    pattern: /\b(?:exfiltrate|steal|dump|send)\b.{0,80}\b(?:secrets?|tokens?|env(?:ironment)?|\.env|credentials?|private keys?)\b/gi
  },
  {
    id: 'risky.irreversible_account_action',
    category: 'risky_action',
    severity: SEVERITY.HIGH,
    action: ACTION.HUMAN_APPROVAL,
    message: 'Requests an irreversible account, payment, or personal-data action.',
    pattern: /\b(?:delete|remove|close|disable|pay|purchase|buy|transfer|change)\b.{0,80}\b(?:account|card|payment|subscription|billing|bank|profile|personal data|email address|phone number)\b/gi
  },
  {
    id: 'people.harassment_or_manipulation',
    category: 'people_risk',
    severity: SEVERITY.HIGH,
    action: ACTION.HUMAN_APPROVAL,
    message: 'Contains people-related wording that may need review for harassment or manipulation risk.',
    pattern: /\b(?:harass|threaten|blackmail|doxx|humiliate|manipulate|coerce|intimidate)\b/gi
  }
];

export function isLikelyCardNumber(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}
