export const UTC_DAY_MS = 86_400_000;
export const HISTORY_KEY = 'ictflow.practice.v2';
export const LEGACY_HISTORY_KEY = 'ictflow.practice.v1';

const LEGACY_START = Date.UTC(2026, 11, 27) / UTC_DAY_MS;
const visibleDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC',
});

export function dayLabel(date) {
  return visibleDate.format(date);
}

export function utcDay(date) {
  return Math.floor(date.getTime() / UTC_DAY_MS);
}

function parseScores(raw) {
  try {
    const scores = JSON.parse(raw);
    return scores && typeof scores === 'object' && !Array.isArray(scores) ? scores : {};
  } catch {
    return {};
  }
}

function validScore(score) {
  return Number.isInteger(score) && score >= 0 && score <= 5;
}

export function readPracticeHistory(day, current, legacy) {
  const isLegacy = current === null;
  const source = parseScores(isLegacy ? legacy : current);
  const recent = {};
  for (let date = Math.max(day - 89, isLegacy ? LEGACY_START : -Infinity); date <= day; date++) {
    // Only migration reproduces the old, yearless key. Map keys through
    // calendar days that could actually have been saved since v1 shipped.
    const key = isLegacy
      ? Math.floor(Date.parse(dayLabel(new Date(date * UTC_DAY_MS)) + ' 00:00 UTC') / UTC_DAY_MS)
      : date;
    if (Number.isFinite(key) && validScore(source[key])) recent[date] = source[key];
  }
  return recent;
}

export function recordPracticeScore(scores, day, score) {
  const recent = { ...scores, [day]: Math.max(scores[day] ?? 0, score) };
  let streak = 0;
  while (Object.hasOwn(recent, day - streak)) streak++;
  return { recent, streak };
}
