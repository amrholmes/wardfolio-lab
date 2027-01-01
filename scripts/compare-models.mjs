// Keyword search plus configured models on the fixed question set.
// Keyword search always runs. Grok runs when XAI_API_KEY is set; MedGemma runs when MEDGEMMA_PORT is set.
// Usage: node scripts/compare-models.mjs [--json results.json]
import { writeFile } from 'node:fs/promises';
import { cases, evidenceFor } from '../public/cases.mjs';
import { findEvidence, selectWithModel } from '../review.mjs';
import { compatibleOptions, resolveModel } from '../server.mjs';
import { questions } from '../eval/questions.mjs';
import { scoreSelection, summarize } from '../eval/score.mjs';

const runners = [{ name: 'Keyword search', select: async (evidence, question) => findEvidence(evidence, question) }];
if (process.env.XAI_API_KEY) {
  const config = resolveModel({ grokApiKey: process.env.XAI_API_KEY, grokModel: process.env.GROK_MODEL, preferred: 'grok' });
  runners.push({ name: `Grok (${config.model})`, select: (evidence, question) => selectWithModel(evidence, question, config) });
}
if (process.env.MEDGEMMA_PORT) {
  const config = resolveModel({ modelPort: process.env.MEDGEMMA_PORT, preferred: 'medgemma' });
  runners.push({ name: `MedGemma (${config.model})`, select: (evidence, question) => selectWithModel(evidence, question, config) });
}

if (process.env.WARDFOLIO_MODEL === 'compatible') {
  const config = resolveModel({ ...compatibleOptions(process.env), preferred: 'compatible' });
  runners.push({
    name: `OpenAI-compatible (${config.model})`,
    select: async (evidence, question) => {
      try {
        return await selectWithModel(evidence, question, config);
      } catch {
        // Keep arbitrary gateway responses out of the exported report.
        throw new Error('Compatible model request or source selection failed');
      }
    },
  });
}

const report = [];
for (const runner of runners) {
  const rows = [];
  for (const item of questions) {
    const evidence = evidenceFor(cases.find(record => record.id === item.caseId));
    const start = performance.now();
    try {
      const selected = (await runner.select(evidence, item.question)).map(source => source.id);
      rows.push({ ...item, selected, seconds: (performance.now() - start) / 1000, score: scoreSelection(item.expected, selected) });
    } catch (error) {
      rows.push({ ...item, selected: [], seconds: (performance.now() - start) / 1000, error: error.message, score: scoreSelection(item.expected, []) });
    }
  }
  report.push({ runner: runner.name, summary: summarize(rows), rows });
}

console.log('| Method | Exact match | Mean F1 | Failed requests | Median seconds |');
console.log('|---|---|---|---|---|');
for (const { runner, summary } of report) {
  const median = summary.medianSeconds === null ? 'n/a' : summary.medianSeconds.toFixed(2);
  console.log(`| ${runner} | ${summary.exact}/${summary.questions} | ${summary.meanF1.toFixed(2)} | ${summary.failures} | ${median} |`);
}
const kinds = [...new Set(questions.map(item => item.kind))];
console.log(`\n| Method | ${kinds.map(kind => `${kind[0].toUpperCase()}${kind.slice(1)} (exact)`).join(' | ')} |`);
console.log(`|---|${kinds.map(() => '---').join('|')}|`);
for (const { runner, rows } of report) {
  console.log(`| ${runner} | ${kinds.map(kind => {
    const subset = rows.filter(row => row.kind === kind);
    return `${subset.filter(row => !row.error && row.score.exact).length}/${subset.length}`;
  }).join(' | ')} |`);
}
if (runners.length === 1) console.log('\nSee the README for optional model comparisons.');
const jsonIndex = process.argv.indexOf('--json');
if (jsonIndex > -1 && process.argv[jsonIndex + 1]) {
  await writeFile(process.argv[jsonIndex + 1], `${JSON.stringify({ date: new Date().toISOString(), report }, null, 2)}\n`);
}
