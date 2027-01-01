# Wardfolio Lab



[![Tests](https://github.com/amrholmes/wardfolio-lab/actions/workflows/test.yml/badge.svg)](https://github.com/amrholmes/wardfolio-lab/actions/workflows/test.yml) ![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg) ![Node >= 22](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg) ![Dependencies: 0](https://img.shields.io/badge/dependencies-0-informational.svg)

Wardfolio Lab is a local prototype for reviewing fictional general medicine cases. It brings lab trends, signed-report excerpts, case discussion, medication documentation practice, and follow-up into one workspace.

**Built with Grok.** In Case discussion, Grok reads a question about the record and chooses which source excerpts answer it. Grok never writes clinical text: it returns source IDs, the app checks every ID against the record, and the page shows only the original excerpts. The same contract runs on a local MedGemma 2 model, so the two can be compared on identical questions.

![Case discussion showing two cited C-reactive protein results from the fictional persistent cough case](docs/case-discussion.png)

*Case discussion in keyword mode. With Grok configured, the same view shows the sources Grok selected.*

| Answer source | Where it runs | What leaves the computer |
|---|---|---|
| Keyword search (default) | In the app | Nothing |
| OpenAI-compatible model | Your configured endpoint | The question and synthetic case excerpts go to that server |
| Grok | xAI API | The question and the synthetic case excerpts |
| MedGemma 2 E4B | Your computer, via LiteRT-LM | Nothing |

## Run the app

Install [Node.js 22 or later](https://nodejs.org/), then run these commands in this folder.

```sh
npm start
```

Open [127.0.0.1:4160](http://127.0.0.1:4160) in a browser. The app has no npm dependencies. On Windows, use `npm.cmd start` if PowerShell blocks npm scripts.

## Try a sample case

1. Open **Investigations**, filter by analyte, and open a source excerpt. The values, flags, units, and ranges come from the synthetic fixture.
2. Open **Radiology reports** to compare the original impressions and review any documented follow-up.
3. Open **Case discussion** and ask about the record. The default demo retrieves source excerpts by keyword. The optional Grok or MedGemma adapter selects which source excerpts to display.
4. Check off a follow-up item, document a fictional medication draft, or save a learning point. These entries are kept in the current browser and scoped to the selected case. Use only fictional information.

## Use Grok for case discussion

Create an API key in the [xAI Console](https://console.x.ai) and start the app with it. The key stays on the server: the browser never receives it, and `/api/status` reports only the provider and model name.

```powershell
$env:XAI_API_KEY = 'xai-...'
npm.cmd start
```

On macOS or Linux, run `XAI_API_KEY=xai-... npm start`. The app uses `grok-4.7` by default. Set `GROK_MODEL` to try another Grok model.

With Grok configured, each discussion question sends one request to `https://api.x.ai/v1/chat/completions`. The request contains the question and the excerpts of the selected built-in case, which are all fictional. Grok may return up to six source IDs. Any other output, an unknown ID, or a failed request makes the app fall back to keyword search and label the fallback. Do not enter real patient information: with Grok enabled, questions leave your computer.

Check the full route with your key:

```sh
node scripts/check-grok.mjs
```

The check passes only when Grok selects the two dated C-reactive protein results (42 and 18 mg/L) from the fictional persistent cough case.

If both `XAI_API_KEY` and `MEDGEMMA_PORT` are set, the local model is used unless `WARDFOLIO_MODEL=grok`.

## Use an OpenAI-compatible model

Choose a server that accepts Chat Completions with system messages and `max_completion_tokens`. Use the API base including its version prefix, without `/chat/completions`. For example, with a local server already running:

```bash
export WARDFOLIO_MODEL=compatible
export WARDFOLIO_BASE_URL=http://127.0.0.1:8080/v1
export WARDFOLIO_MODEL_ID=your-served-model
npm start
```

For a remote server use HTTPS. If it requires a bearer token, set `WARDFOLIO_API_KEY` in the server environment. This adapter never borrows the xAI key. Only use fictional questions and cases. A local gateway may forward them to another service.

The model selects source IDs. An unavailable server or invalid selection returns the app to keyword search for that question. Unset `WARDFOLIO_MODEL` and restart to restore the usual provider selection.

With `WARDFOLIO_MODEL=compatible`, `npm run compare` also sends the full question set to the configured endpoint. This may incur charges.

## Compare source selection methods

`eval/questions.mjs` holds 17 fixed questions about the three synthetic cases, each with the source IDs a correct answer cites. Seven are paraphrased so that they share no keyword with the right source (for example, "Are the red cells smaller than normal?" for the MCV results, or "Which water tablet was the patient taking?" for a note that names a thiazide diuretic), and three ask about records that do not exist and should return nothing.

```sh
node scripts/compare-models.mjs --json results.json
```

Keyword search always runs. Grok runs when `XAI_API_KEY` is set, and MedGemma runs when `MEDGEMMA_PORT` is set. The script prints exact matches, mean F1 over the cited source IDs, failed requests, and median latency for each method, followed by exact matches for each question type. Keyword search answers all 7 direct and all 3 absent questions exactly, and 1 of the 7 paraphrased questions.

| Method | Exact match | Mean F1 | Failed requests | Median seconds |
|---|---|---|---|---|
| Keyword search | 11/17 | 0.69 | 0 | 0.00 |
| Grok | not yet run | | | |
| MedGemma 2 E4B | not yet run | | | |

Seventeen questions over three cases is a small test set. Treat the table as a smoke test of the selection contract, not as a measure of clinical accuracy.

## Optional local MedGemma 2

Download the 4.69 GB `medgemma-2-e4b-it.litertlm` file after accepting the [model terms on Hugging Face](https://huggingface.co/litert-community/medgemma-2-e4b-it-litert-lm). Install LiteRT-LM 0.20.1 using [Google’s instructions](https://developers.google.com/edge/litert-lm/models/medgemma-2). From the Wardfolio folder, import the downloaded file once and start the model server.

```powershell
litert-lm import "$env:USERPROFILE\Downloads\medgemma-2-e4b-it.litertlm" medgemma-2-e4b
litert-lm serve --config medgemma-cpu.json
```

The included profile uses two CPU threads for text inference and a 2,048-token context. The runtime loads the model on the first question. Stop the model server with Ctrl+C in its terminal to release its memory. In a second terminal in the Wardfolio folder, run:

```powershell
$env:MEDGEMMA_PORT = '9379'
npm.cmd start
```

In this mode the app makes model requests only to `127.0.0.1` on that port. It sends the sample case excerpts and the discussion question. The model may select up to six existing source IDs. The app verifies those IDs and renders the original excerpts. If the request fails or the response cannot be validated, the app labels the fallback to keyword search.

With the model server running, use `node scripts/check-medgemma.mjs` to test the full review route. The check requires the local model to select the two dated C-reactive protein results from the fictional persistent cough case. A keyword fallback or an incorrect citation fails the check.

On December 5, 2026, the E4B model passed this check on Windows with LiteRT-LM 0.20.1 and the included CPU profile. It selected the records for 42 and 18 mg/L. The first request took 28.6 seconds. Repeating it through the running app took 27.0 seconds. The model server peaked at 3.60 GB of resident memory across these requests. This measures one synthetic retrieval task on one computer.

## Project status

This prototype uses three built-in synthetic cases and supports Grok and local MedGemma for source selection. Its medication form records manually entered text for practice. Upcoming work includes document import, a larger synthetic evaluation set, image viewing, and validation of any future clinical or medication-checking workflow. Use the prototype only for software development and education. The repository contains application code and synthetic case fixtures. MedGemma weights are obtained separately under Google’s [HAI-DEF terms](https://developers.google.com/health-ai-developer-foundations/terms).

Run the automated checks with `npm test` or `node --test`. GitHub Actions runs the same tests and the keyword evaluation on every pull request. The Grok and MedGemma tests use simulated model responses and verify the request, the output contract, the fallback, and that the API key is never sent to the browser. They make no network requests.

## License

Application code and synthetic fixtures are available under the [MIT License](LICENSE).


## Contributing, Security & Changelog

- See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, testing, and pull request guidelines.
- See [SECURITY.md](SECURITY.md) for vulnerability reporting and security boundaries.
- See [CHANGELOG.md](CHANGELOG.md) for release history.
