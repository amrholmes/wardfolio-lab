import assert from 'node:assert/strict';
import { createAppServer } from '../server.mjs';
import { once } from 'node:events';

// Exercise the same HTTP route as Case discussion using a fictional case.
const app = createAppServer({ modelPort: process.env.MEDGEMMA_PORT ?? '9379' });
app.listen(0, '127.0.0.1');
try {
  await once(app, 'listening');
  const origin = `http://127.0.0.1:${app.address().port}`;
  const start = performance.now();
  const response = await fetch(`${origin}/api/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({
      caseId: 'WF-001',
      question: 'Which two C-reactive protein results are recorded? Select both dates.',
    }),
  });
  assert.equal(response.status, 200);
  const { mode, evidence } = await response.json();
  assert.equal(mode, 'medgemma', `Expected real model inference, received ${mode}`);
  assert.deepEqual(evidence.map(item => item.id).sort(), ['L2', 'L5']);
  for (const item of evidence) console.log(`${item.date}: ${item.text} [${item.source}]`);
  console.log(`Local MedGemma check passed in ${((performance.now() - start) / 1000).toFixed(1)} seconds.`);
} finally {
  app.close();
}
