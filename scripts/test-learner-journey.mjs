import assert from 'node:assert/strict';
import { MODULES, LEARNING_ORDER } from '../lib/curriculum.js';
import { UTC_DAY_MS, dayLabel, utcDay, readPracticeHistory, recordPracticeScore } from '../lib/practice-history.mjs';

const before = new Date('2026-12-31T23:59:59.999Z');
const after = new Date('2027-01-01T00:00:00.000Z');
const day = utcDay(after);
assert.equal(day - utcDay(before), 1, 'practice is keyed by the UTC day');
assert.equal(utcDay(new Date('2027-01-01T05:00:00+05:00')), day);
assert.equal(utcDay(new Date('2026-12-31T16:00:00-08:00')), day);
assert.equal(utcDay(new Date('2028-03-01T00:00:00Z')) - utcDay(new Date('2028-02-29T00:00:00Z')), 1);

const oldKey = date => Math.floor(Date.parse(dayLabel(date) + ' 00:00 UTC') / UTC_DAY_MS);
const legacy = JSON.stringify({
  [oldKey(before)]: 0,
  [oldKey(new Date('2026-12-26T00:00:00Z'))]: 5,
  [oldKey(new Date('2027-01-02T00:00:00Z'))]: 4,
});
const migrated = readPracticeHistory(day, null, legacy);
assert.deepEqual(migrated, { [day - 1]: 0 }, 'retain zero, ignore dates outside the plausible v1 window');
const jan1 = recordPracticeScore(migrated, day, 3);
assert.equal(jan1.streak, 2);
const reopened = readPracticeHistory(day + 1, JSON.stringify(jan1.recent), legacy);
const jan2 = recordPracticeScore(reopened, day + 1, 4);
assert.equal(jan2.streak, 3);
assert.equal(recordPracticeScore(jan2.recent, day + 1, 2).recent[day + 1], 4);
assert.equal(recordPracticeScore(jan2.recent, day + 1, 5).recent[day + 1], 5);
assert.equal(recordPracticeScore(jan2.recent, day + 3, 1).streak, 1);
assert.deepEqual(readPracticeHistory(day, '{}', legacy), {}, 'v1 is not reimported after v2 exists');
assert.deepEqual(readPracticeHistory(day, '{broken', legacy), {});
assert.deepEqual(readPracticeHistory(day, JSON.stringify({
  [day - 90]: 5, [day - 89]: 1, [day - 1]: '4', [day]: 6, [day + 1]: 5,
}), null), { [day - 89]: 1 });

assert.deepEqual(LEARNING_ORDER.slice(0, 6).map(({ id }) => id), [1, 2, 3, 19, 29, 101]);
assert.deepEqual(LEARNING_ORDER.map(m => Number(m.module)), Array.from({ length: 38 }, (_, i) => i + 1));
assert.deepEqual(LEARNING_ORDER.map(m => m.id).sort((a, b) => a - b), MODULES.map(m => m.id).sort((a, b) => a - b));
console.log('Practice rollover, browser history migration and curriculum order passed.');
