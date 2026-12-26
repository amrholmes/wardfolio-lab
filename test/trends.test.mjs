import assert from 'node:assert/strict';
import test from 'node:test';
import { cases, evidenceFor } from '../public/cases.mjs';
import { matchParts } from '../public/match.mjs';
import { axisTicks, chart, labTrends, layout, parseRange } from '../public/trends.mjs';

const lab = (value, date, extra = {}) => ({ name: 'Test', value, unit: 'mg/L', range: '0–5', date, flag: 'High', ...extra });
const marked = (text, question) => matchParts(text, question).filter(part => part.match).map(part => part.text);

test('trends run oldest to newest and keep the source ID of every result', () => {
  const crp = labTrends(cases[0].labs).find(trend => trend.name === 'C-reactive protein');
  assert.deepEqual(crp.points.map(point => [point.id, point.value]), [['L5', 42], ['L2', 18]]);
  assert.deepEqual(crp.change, { direction: 'down', amount: '24', since: '2026-11-08' });
  assert.deepEqual(crp.range, { low: 0, high: 5 });
});

test('every built-in lab result has a chart, and its flag agrees with its range', () => {
  for (const record of cases) {
    assert.equal(labTrends(record.labs).flatMap(trend => trend.points).length, record.labs.length, record.id);
    for (const item of record.labs) {
      const { low, high } = parseRange(item.range);
      const expected = Number(item.value) < low ? 'Low' : Number(item.value) > high ? 'High' : 'In range';
      assert.equal(item.flag, expected, `${record.id} ${item.name} ${item.date}`);
    }
  }
});

test('the change keeps the reported precision', () => {
  assert.equal(labTrends([lab('1.1', '2026-01-02'), lab('1.0', '2026-01-01')])[0].change.amount, '0.1');
  assert.equal(labTrends([lab('6.2', '2026-01-02'), lab('48.0', '2026-01-01')])[0].change.amount, '41.8');
  assert.equal(labTrends([lab('5', '2026-01-02'), lab('5', '2026-01-01')])[0].change.direction, 'unchanged');
});

test('results that cannot share one axis are not charted', () => {
  assert.deepEqual(labTrends([lab('5', '2026-01-01')]), []);
  assert.deepEqual(labTrends([lab('5', '2026-01-01'), lab('<3', '2026-01-02')]), []);
  assert.deepEqual(labTrends([lab('5', '2026-01-01'), lab('5', '2026-01-02', { unit: 'mg/dL' })]), []);
  assert.equal(labTrends([lab('5', '2026-01-01'), lab('5', '2026-01-02', { range: '0–10' })])[0].range, null);
});

test('chart coordinates stay inside the plot and space results by date', () => {
  for (const trend of cases.flatMap(record => labTrends(record.labs))) {
    const { points, band, ticks } = layout(trend);
    for (const y of [...points.map(point => point.y), band.y, band.y + band.height, ...ticks.map(tick => tick.y)]) {
      assert.ok(y >= chart.top - 0.1 && y <= chart.height - chart.bottom + 0.1, `${trend.name} ${y}`);
    }
  }
  const { points } = layout(labTrends([lab('1', '2026-01-01'), lab('2', '2026-01-02'), lab('3', '2026-01-05')])[0]);
  assert.ok(Math.abs((points[2].x - points[1].x) / (points[1].x - points[0].x) - 3) < 0.05);
  assert.deepEqual(axisTicks([0, 42]).map(tick => tick.text), ['0', '20', '40', '60']);
});

test('highlighting marks question words and aliases without changing the excerpt', () => {
  const text = evidenceFor(cases[0]).find(item => item.id === 'L2').text;
  assert.deepEqual(marked(text, 'Is the CRP high?'), ['C-reactive protein', 'high']);
  assert.deepEqual(marked(text, 'What is in the record?'), []);
  assert.deepEqual(marked('No pleural effusion described.', 'Any EFFUSION?'), ['effusion']);
  for (const question of ['Is the CRP high?', '', '<b>&', 'C-reactive protein 18']) {
    assert.equal(matchParts(text, question).map(part => part.text).join(''), text);
  }
});
