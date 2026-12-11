// Scores one answer against the expected source IDs.
export function scoreSelection(expected, selected) {
  const want = new Set(expected);
  const got = new Set(selected);
  const hits = [...got].filter(id => want.has(id)).length;
  const exact = hits === want.size && got.size === want.size;
  if (want.size === 0) return { exact, precision: got.size === 0 ? 1 : 0, recall: 1, f1: got.size === 0 ? 1 : 0 };
  const precision = got.size ? hits / got.size : 0;
  const recall = hits / want.size;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { exact, precision, recall, f1 };
}

export function summarize(rows) {
  const answered = rows.filter(row => !row.error);
  const mean = values => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);
  const times = answered.map(row => row.seconds).sort((a, b) => a - b);
  return {
    questions: rows.length,
    exact: answered.filter(row => row.score.exact).length,
    meanF1: mean(rows.map(row => (row.error ? 0 : row.score.f1))),
    failures: rows.length - answered.length,
    medianSeconds: times.length ? times[Math.floor(times.length / 2)] : null,
  };
}
