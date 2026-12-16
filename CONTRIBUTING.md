# Contributing to wardfolio-lab

Thank you for your interest in contributing to `wardfolio-lab`!

## Requirements

- **Node.js >= 22**
- **Zero runtime dependencies** — keep `package.json` dependency-free unless a dependency is discussed and approved in an issue first.

## Local Development

Start the local server (binds to `http://127.0.0.1:4160`):

```bash
npm start
```

Run the offline unit test suite (uses simulated model responses; no network requests):

```bash
npm test
```

Run the 17-question citation evaluation benchmark:

```bash
npm run compare
```

Optional adapter checks (require local setup / credentials):
- Grok: set `XAI_API_KEY` and run `npm run check:grok`
- MedGemma 2 E4B: run LiteRT-LM on `MEDGEMMA_PORT=9379` and run `node scripts/check-medgemma.mjs`

## Project Rules

1. **Synthetic data only:** Never commit real patient records, clinical notes, or personally identifiable health information (PHI).
2. **Preserve the citation contract:** Answers must cite valid source IDs from the synthetic case fixtures, with clean fallback behavior when evidence is absent.
3. **Keep API keys server-side:** Never expose `XAI_API_KEY` or other secrets to browser code or client responses.

## Pull Requests

1. Open an issue first for larger features or architectural changes.
2. Keep pull requests focused and include unit tests under `test/`.
3. Verify `npm test` passes and include before/after `npm run compare` output when changing retrieval, prompting, or evaluation logic.
