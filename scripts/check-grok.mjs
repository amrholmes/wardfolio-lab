import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createAppServer } from '../server.mjs';

// Exercise the same HTTP route as Case discussion with Grok, using a fictional case.
assert.ok(process.env.XAI_API_KEY, 'Set XAI_API_KEY before running this check.');
const app = createAppServer({ grokApiKey: process.env.XAI_API_KEY, grokModel: process.env.GROK_MODEL, preferred: 'grok' });
app.listen(0, '127.0.0.1');
try {
  await once(app, 'listening');
  const origin = `http://127.0.0.1:${app.address().port}`;
  const start = performance.now();
  const response = await fetch(`${origin}/api/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ caseId: 'WF-001', question: 'Which two C-reactive protein results are recorded? Select both dates.' }),
  });
  assert.equal(response.status, 200);
  const { mode, evidence } = await response.json();
  assert.equal(mode, 'grok', `Expected a Grok selection, received ${mode}`);
  assert.deepEqual(evidence.map(item => item.id).sort(), ['L2', 'L5']);
  for (const item of evidence) console.log(`${item.date}: ${item.text} [${item.source}]`);
  console.log(`Grok check passed in ${((performance.now() - start) / 1000).toFixed(1)} seconds.`);
} finally {
  app.close();
}
