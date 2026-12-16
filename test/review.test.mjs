import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { reviewQuestion } from '../review.mjs';
import { createAppServer } from '../server.mjs';

const config = { endpoint: 'http://127.0.0.1:9379/v1/chat/completions', model: 'medgemma-2-e4b' };
const modelResponse = content => async () => Response.json({ choices: [{ message: { content } }] });

test('demo finds both radiology passages from the selected case', async () => {
  const result = await reviewQuestion('WF-001', 'Compare the radiology reports');
  assert.equal(result.mode, 'demo');
  assert.deepEqual(result.evidence.map(item => item.id), ['R1', 'R2']);
  assert.match(result.evidence[0].text, /right basilar opacity/);
});

test('a question about the radiologist cites the report, not the visit note', async () => {
  const followUp = await reviewQuestion('WF-001', 'What follow-up did the radiologist suggest?');
  assert.deepEqual(followUp.evidence.map(item => item.id), ['R1']);
  const xrays = await reviewQuestion('WF-002', 'Compare the two chest X-rays');
  assert.deepEqual(xrays.evidence.map(item => item.id).sort(), ['R1', 'R2']);
});

test('demo returns no source when the question is unrelated', async () => {
  const result = await reviewQuestion('WF-001', 'Is there an ophthalmology assessment?');
  assert.deepEqual(result.evidence, []);
});

test('MedGemma can select IDs but the app supplies the original excerpts', async () => {
  const result = await reviewQuestion('WF-002', 'Compare chest reports', config, modelResponse('["R2","R1","R2"]'));
  assert.equal(result.mode, 'medgemma');
  assert.deepEqual(result.evidence.map(item => item.id), ['R2', 'R1']);
  assert.match(result.evidence[0].text, /focal pulmonary opacity/);
});

test('an invented citation falls back to the demo with an explicit mode', async () => {
  const result = await reviewQuestion('WF-001', 'Compare the radiology reports', config, modelResponse('["ZZ1"]'));
  assert.equal(result.mode, 'fallback');
  assert.deepEqual(result.evidence.map(item => item.id), ['R1', 'R2']);
});

test('the HTTP interface serves the workspace and restricts review to its local origin', async t => {
  const app = createAppServer();
  app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  await once(app, 'listening');
  const origin = `http://127.0.0.1:${app.address().port}`;
  const homepage = await fetch(origin);
  assert.match(await homepage.text(), /Wardfolio Lab/);
  assert.match(homepage.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const payload = { caseId: 'WF-002', question: 'Show the lab trends' };
  const post = (originHeader, body = payload) => fetch(`${origin}/api/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: originHeader },
    body: JSON.stringify(body),
  });
  assert.equal((await post('https://example.com')).status, 403);
  assert.equal((await post(origin, { ...payload, caseId: 'unknown' })).status, 400);
  const response = await post(origin);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).evidence[0].label, 'Hemoglobin');
});
