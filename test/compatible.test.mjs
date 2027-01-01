import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { cases, evidenceFor } from '../public/cases.mjs';
import { reviewQuestion, selectionPrompt } from '../review.mjs';
import { createAppServer, resolveModel } from '../server.mjs';

const options = {
  preferred: 'compatible', baseUrl: 'https://gateway.example/team/v1/',
  compatibleModel: 'example/selector', compatibleKey: 'fixture',
};

test('compatible selection is explicit and requires a base URL and model', () => {
  assert.deepEqual(resolveModel({ ...options, preferred: undefined }), {});
  assert.equal(resolveModel({ ...options, preferred: undefined, modelPort: 9379 }).provider, 'medgemma');
  assert.throws(() => resolveModel({ ...options, compatibleModel: '' }), /WARDFOLIO_MODEL_ID/);
  for (const baseUrl of ['', 'invalid', 'http://gateway.example/v1', 'https://gateway.example/v1?query=yes']) {
    assert.throws(() => resolveModel({ ...options, baseUrl }), /WARDFOLIO_BASE_URL/);
  }
});

test('one request carries the exact selection contract and only cited fixtures return', async () => {
  const question = 'Which sources are relevant?';
  const calls = [];
  const result = await reviewQuestion('WF-001', question, resolveModel(options), async (url, init) => {
    calls.push({ url, init });
    return Response.json({ choices: [{ message: { content: '["R1","R1"]' } }] });
  });
  assert.equal(calls.length, 1);
  const [{ url, init }] = calls;
  assert.equal(url, 'https://gateway.example/team/v1/chat/completions');
  assert.equal(init.method, 'POST');
  assert.equal(init.redirect, 'error');
  assert.equal(init.headers.Authorization, 'Bearer fixture');
  const sources = evidenceFor(cases[0]);
  assert.deepEqual(JSON.parse(init.body), {
    model: options.compatibleModel, max_completion_tokens: 1024,
    messages: [
      { role: 'system', content: selectionPrompt },
      { role: 'user', content: JSON.stringify({ question, sources }) },
    ],
  });
  assert.equal(result.mode, 'compatible');
  assert.deepEqual(result.evidence, [sources.find(source => source.id === 'R1')]);
});

test('a keyless local endpoint never inherits the Grok key and can select no sources', async () => {
  const config = resolveModel({ ...options, baseUrl: 'http://127.0.0.1:8080/v1', compatibleKey: undefined, grokApiKey: 'unused' });
  let headers;
  const result = await reviewQuestion('WF-001', 'Any matches?', config, async (_, init) => {
    headers = init.headers;
    return Response.json({ choices: [{ message: { content: '[]' } }] });
  });
  assert.equal(result.mode, 'compatible');
  assert.equal(headers.Authorization, undefined);
  assert.deepEqual(result.evidence, []);
});

test('bad IDs and provider errors fall back locally without exposing the key or URL', async t => {
  let calls = 0;
  const app = createAppServer({ ...options, fetchRequest: async () => {
    calls++;
    return calls === 1 ? Response.json({ choices: [{ message: { content: '["R1","unknown"]' } }] })
      : new Response(options.compatibleKey, { status: 429 });
  } });
  app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  await once(app, 'listening');
  const origin = `http://127.0.0.1:${app.address().port}`;
  const status = await fetch(origin + '/api/status');
  assert.deepEqual(await status.json(), {
    modelConfigured: true, provider: 'compatible', label: 'OpenAI-compatible model', model: options.compatibleModel,
  });
  for (let i = 0; i < 2; i++) {
    const response = await fetch(origin + '/api/review', {
      method: 'POST', headers: { origin, 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseId: 'WF-001', question: 'Compare the radiology reports' }),
    });
    const text = await response.text();
    assert.doesNotMatch(text, /fixture|gateway\.example/);
    const result = JSON.parse(text);
    assert.equal(result.mode, 'fallback');
    assert.equal(result.provider, 'compatible');
    assert.deepEqual(result.evidence.map(item => item.id), ['R1', 'R2']);
  }
  assert.equal(calls, 2);
});
