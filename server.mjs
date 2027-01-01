import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { providers, reviewQuestion } from './review.mjs';

const loopback = '127.0.0.1';
const medgemmaModel = 'medgemma-2-e4b';
export const grokEndpoint = 'https://api.x.ai/v1/chat/completions';
export const defaultGrokModel = 'grok-4.7';
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/cases.mjs', ['cases.mjs', 'text/javascript; charset=utf-8']],
]);

function headers(response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
}

function json(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

async function parseBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 4096) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

export function compatibleOptions(env) {
  return {
    baseUrl: env.WARDFOLIO_BASE_URL,
    compatibleModel: env.WARDFOLIO_MODEL_ID,
    compatibleKey: env.WARDFOLIO_API_KEY,
  };
}

function chatEndpoint(baseUrl) {
  const url = URL.canParse(baseUrl) ? new URL(baseUrl) : null;
  const local = url && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!url || (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
      url.username || url.password || url.href.includes('?') || url.href.includes('#')) {
    throw new Error('Set WARDFOLIO_BASE_URL to an HTTPS or loopback API base without credentials, query or fragment');
  }
  url.pathname = url.pathname.replace(/\/+$/, '') + '/chat/completions';
  return url.href;
}

// Chooses the model behind Case discussion. Nothing is sent to a model unless one is configured.
// MEDGEMMA_PORT selects the local model; XAI_API_KEY selects Grok. If both are set,
// WARDFOLIO_MODEL=grok or WARDFOLIO_MODEL=medgemma decides.
export function resolveModel({ modelPort, grokApiKey, grokModel, preferred, baseUrl, compatibleModel, compatibleKey: apiKey } = {}) {
  if (preferred === 'compatible') {
    if (!compatibleModel?.trim()) throw new Error('Set WARDFOLIO_MODEL_ID to use a compatible endpoint');
    return { provider: preferred, endpoint: chatEndpoint(baseUrl), model: compatibleModel, apiKey };
  }
  if (preferred !== undefined && !Object.hasOwn(providers, preferred)) throw new Error('WARDFOLIO_MODEL must be grok, medgemma or compatible');
  const choice = preferred ?? (modelPort !== undefined ? 'medgemma' : grokApiKey ? 'grok' : undefined);
  if (choice === 'medgemma') {
    const port = Number(modelPort ?? '9379');
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('MEDGEMMA_PORT must be a local TCP port from 1 to 65535');
    return { provider: 'medgemma', endpoint: `http://${loopback}:${port}/v1/chat/completions`, model: medgemmaModel };
  }
  if (choice === 'grok') {
    if (!grokApiKey) throw new Error('Set XAI_API_KEY to use Grok');
    return { provider: 'grok', endpoint: grokEndpoint, model: grokModel || defaultGrokModel, apiKey: grokApiKey };
  }
  return {};
}

export function createAppServer({ fetchRequest = fetch, ...options } = {}) {
  const config = resolveModel(options);
  return createServer(async (request, response) => {
    headers(response);
    const actualHost = `${loopback}:${request.socket.localPort}`;
    if (request.headers.host !== actualHost) return json(response, 403, { error: 'Open the workspace at its 127.0.0.1 address.' });
    const path = request.url.split('?')[0];
    if (path === '/api/review' && request.method === 'POST') {
      if (request.headers.origin !== `http://${actualHost}`) return json(response, 403, { error: 'Request from an unrecognized origin.' });
      if (request.headers['content-type']?.split(';')[0] !== 'application/json') return json(response, 415, { error: 'Expected JSON.' });
      const body = await parseBody(request);
      if (!body) return json(response, 400, { error: 'Expected a small JSON object.' });
      const result = await reviewQuestion(body.caseId, body.question, config, fetchRequest);
      return result ? json(response, 200, result) : json(response, 400, { error: 'Select a sample case and enter a question of up to 500 characters.' });
    }
    if (request.method === 'GET' && path === '/api/status') return json(response, 200, {
      modelConfigured: Boolean(config.endpoint),
      provider: config.provider ?? null,
      label: config.provider ? providers[config.provider].label : null,
      model: config.model ?? null,
    });

    const asset = assets.get(path);
    if (!asset || request.method !== 'GET') return json(response, 404, { error: 'Page not found.' });
    try {
      const content = await readFile(new URL(`./public/${asset[0]}`, import.meta.url));
      response.writeHead(200, { 'Content-Type': asset[1] });
      response.end(content);
    } catch {
      json(response, 500, { error: 'Asset could not be loaded.' });
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.WARDFOLIO_PORT ?? '4160');
  const app = createAppServer({
    ...compatibleOptions(process.env),
    modelPort: process.env.MEDGEMMA_PORT,
    grokApiKey: process.env.XAI_API_KEY,
    grokModel: process.env.GROK_MODEL,
    preferred: process.env.WARDFOLIO_MODEL || undefined,
  });
  app.listen(port, loopback, () => {
    console.log(`Wardfolio Lab is running at http://${loopback}:${port}`);
  });
}
