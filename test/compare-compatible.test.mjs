import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { promisify } from 'node:util';
import { questions } from '../eval/questions.mjs';

test('comparison adds an explicitly selected endpoint and counts failures separately', async t => {
  const paths = [];
  const stub = createServer((request, response) => {
    request.resume();
    paths.push(request.url);
    if (paths.length === 1) response.writeHead(429).end();
    else response.end(JSON.stringify({ choices: [{ message: { content: '[]' } }] }));
  });
  stub.listen(0, '127.0.0.1');
  t.after(() => stub.close());
  await once(stub, 'listening');
  const env = {
    WARDFOLIO_BASE_URL: `http://127.0.0.1:${stub.address().port}/v1`,
    WARDFOLIO_MODEL_ID: 'selector',
  };
  const script = fileURLToPath(new URL('../scripts/compare-models.mjs', import.meta.url));
  const run = promisify(execFile);
  const baseline = await run(process.execPath, [script], { env });
  assert.match(baseline.stdout, /Keyword search/);
  assert.equal(paths.length, 0);
  const { stdout } = await run(process.execPath, [script], { env: { ...env, WARDFOLIO_MODEL: 'compatible' } });
  assert.deepEqual(paths, questions.map(() => '/v1/chat/completions'));
  assert.match(stdout, /OpenAI-compatible \(selector\) \| [^|]+ \| [^|]+ \| 1 \|/);
});
