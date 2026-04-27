export function getPromptAdvice(text) {
  const input = String(text ?? '').trim();
  const advice = [];
  const lower = input.toLowerCase();

  if (!input) {
    advice.push(makeAdvice('empty_prompt', 'Prompt is empty.', 'Add a concrete goal and the input/context to inspect.'));
    return result(advice);
  }

  if (input.length < 30) {
    advice.push(makeAdvice('too_short', 'Prompt is very short.', 'Add goal, relevant context, and expected output format.'));
  }

  if (!hasGoalSignal(lower)) {
    advice.push(makeAdvice('missing_goal', 'Goal is not explicit.', 'State what should be produced or decided.'));
  }

  if (!hasOutputSignal(lower)) {
    advice.push(makeAdvice('missing_output', 'Expected output format is not clear.', 'Ask for a specific shape such as checklist, JSON, table, patch, or repro steps.'));
  }

  if (!hasAcceptanceSignal(lower)) {
    advice.push(makeAdvice('missing_acceptance', 'Success criteria are not explicit.', 'Add acceptance criteria, verification steps, or evidence requirements.'));
  }

  if (/\b(?:do it|fix it|make it|handle this|розбери|пофікси|зроби)\b/i.test(input) && input.length < 180) {
    advice.push(makeAdvice('ambiguous_scope', 'Scope may be ambiguous.', 'Mention files, system boundary, or what is intentionally out of scope.'));
  }

  if (/\b(?:everything|all|усе|все|повністю|будь-що)\b/i.test(input) && !/\b(?:except|exclude|крім|окрім|не чіпай)\b/i.test(input)) {
    advice.push(makeAdvice('broad_scope', 'Scope sounds broad.', 'Add exclusions or priority order to avoid accidental extra work.'));
  }

  if (/\b(?:bug|error|failed|crash|issue|баг|помилка|падає|не працює)\b/i.test(input) && !/\b(?:repro|steps|log|screenshot|expected|actual|кроки|лог|скрін|очікувано|фактично)\b/i.test(input)) {
    advice.push(makeAdvice('missing_debug_evidence', 'Debug prompt lacks evidence fields.', 'Add repro steps, expected vs actual, logs/screenshots, and environment.'));
  }

  return result(advice);
}

function result(advice) {
  return {
    blocking: false,
    adviceCount: advice.length,
    advice
  };
}

function makeAdvice(id, message, suggestion) {
  return {
    id,
    severity: 'suggestion',
    message,
    suggestion
  };
}

function hasGoalSignal(value) {
  return /\b(?:goal|need|want|please|implement|create|fix|review|analyze|зроби|треба|хочу|ціль|реалізуй|перевір|проаналізуй)\b/.test(value);
}

function hasOutputSignal(value) {
  return /\b(?:output|return|format|json|table|checklist|plan|patch|diff|report|вивід|формат|таблиц|план|звіт|список)\b/.test(value);
}

function hasAcceptanceSignal(value) {
  return /\b(?:verify|test|acceptance|evidence|done when|success|pass|перевір|тест|доказ|готово коли|успіх)\b/.test(value);
}
