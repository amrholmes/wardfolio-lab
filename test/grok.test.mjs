import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { cases, evidenceFor } from '../public/cases.mjs';
import { reviewQuestion } from '../review.mjs';
import { createAppServer, defaultGrokModel, grokEndpoint, resolveModel } from '../server.mjs';
import { questions } from '../eval/questions.mjs';
import { scoreSelection } from '../eval/score.mjs';

const grok = resolveModel({ grokApiKey: 'xai-test-key', preferred: 'grok' });

function recordingResponse(content, status = 200) {
  const calls = [];
  const fetchRequest = async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    return status === 200 ? Response.json({ choices: [{ message: { content } }] }) : new Response('error', { status });
  };
  return { calls, fetchRequest };
}

test('XAI_API_KEY alone selects Grok on the xAI chat completions endpoint', () => {
  assert.deepEqual(grok, { provider: 'grok', endpoint: grokEndpoint, model: defaultGrokModel, apiKey: 'xai-test-key' });
  assert.equal(resolveModel({ grokApiKey: 'k', grokModel: 'grok-custom' }).model, 'grok-custom');
  assert.equal(resolveModel({ modelPort: '9379', grokApiKey: 'k' }).provider, 'medgemma');
  assert.equal(resolveModel({ modelPort: '9379', grokApiKey: 'k', preferred: 'grok' }).provider, 'grok');
  assert.deepEqual(resolveModel({}), {});
  assert.throws(() => resolveModel({ preferred: 'grok' }), /XAI_API_KEY/);
  assert.throws(() => resolveModel({ preferred: 'other' }), /grok or medgemma/);
});

test('Grok receives a bearer token and the fixed selection contract', async () => {
  const { calls, fetchRequest } = recordingResponse('["L2","L5"]');
  const result = await reviewQuestion('WF-001', 'Which CRP results are recorded?', grok, fetchRequest);
  assert.equal(result.mode, 'grok');
  assert.deepEqual(result.evidence.map(item => item.id), ['L2', 'L5']);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.x.ai/v1/chat/completions');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer xai-test-key');
  assert.equal(calls[0].options.redirect, 'error');
  assert.equal(calls[0].body.model, defaultGrokModel);
  assert.equal(calls[0].body.temperature, 0);
  assert.match(calls[0].body.messages[0].content, /Output only a JSON array of source IDs/);
  assert.deepEqual(JSON.parse(calls[0].body.messages[1].content).sources.map(item => item.id), evidenceFor(cases[0]).map(item => item.id));
});

test('Grok output in a code fence is accepted, but only the original excerpts are shown', async () => {
  const { fetchRequest } = recordingResponse('```json\n["R1"]\n```');
  const result = await reviewQuestion('WF-001', 'What follow-up did the radiologist suggest?', grok, fetchRequest);
  assert.equal(result.mode, 'grok');
  assert.equal(result.evidence[0].text, evidenceFor(cases[0]).find(item => item.id === 'R1').text);
});

test('Grok errors, invented IDs and free text fall back to keyword search and say so', async () => {
  for (const [content, status] of [['["ZZ9"]', 200], ['The CRP improved from 42 to 18.', 200], ['["L1","L2","L3","L4","L5","L6","R1"]', 200], ['[]', 401]]) {
    const { fetchRequest } = recordingResponse(content, status);
    const result = await reviewQuestion('WF-001', 'Compare the radiology reports', grok, fetchRequest);
    assert.equal(result.mode, 'fallback', content);
    assert.equal(result.provider, 'grok');
    assert.deepEqual(result.evidence.map(item => item.id), ['R1', 'R2']);
  }
});

test('the status route names Grok without exposing the API key', async t => {
  const app = createAppServer({ grokApiKey: 'xai-secret-value', preferred: 'grok' });
  app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  await once(app, 'listening');
  const response = await fetch(`http://127.0.0.1:${app.address().port}/api/status`);
  const text = await response.text();
  assert.deepEqual(JSON.parse(text), { modelConfigured: true, provider: 'grok', label: 'Grok', model: defaultGrokModel });
  assert.doesNotMatch(text, /xai-secret-value/);
});

test('every expected source ID in the evaluation set exists in its case', () => {
  for (const item of questions) {
    const ids = new Set(evidenceFor(cases.find(record => record.id === item.caseId)).map(source => source.id));
    for (const id of item.expected) assert.ok(ids.has(id), `${item.question}: ${id}`);
  }
});

test('the evaluation set stays within the contract and covers every case and question type', () => {
  assert.ok(questions.length >= 50 && questions.length <= 100, `${questions.length} questions`);
  assert.equal(new Set(questions.map(item => `${item.caseId} ${item.question}`)).size, questions.length);
  for (const item of questions) {
    assert.ok(['direct', 'dated', 'paraphrase', 'absent'].includes(item.kind), item.question);
    assert.ok(item.expected.length <= 6, item.question);
    assert.equal(item.expected.length === 0, item.kind === 'absent', item.question);
    if (item.kind === 'dated') assert.equal(item.expected.length, 1, item.question);
  }
  for (const record of cases) {
    const kinds = new Set(questions.filter(item => item.caseId === record.id).map(item => item.kind));
    assert.deepEqual([...kinds].sort(), ['absent', 'dated', 'direct', 'paraphrase'], record.id);
  }
});

test('selection scoring handles exact, partial and empty answers', () => {
  assert.deepEqual(scoreSelection(['L2', 'L5'], ['L5', 'L2']), { exact: true, precision: 1, recall: 1, f1: 1 });
  assert.equal(scoreSelection(['L2', 'L5'], ['L2', 'L1']).f1, 0.5);
  assert.equal(scoreSelection([], []).exact, true);
  assert.equal(scoreSelection([], ['N1']).f1, 0);
});
