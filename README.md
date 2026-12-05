# Wardfolio Lab

Wardfolio Lab is a local prototype for reviewing fictional general medicine cases. It brings lab trends, signed-report excerpts, case discussion, medication documentation practice, and follow-up into one workspace.

## Run the app

Install [Node.js 22 or later](https://nodejs.org/), then run these commands in this folder.

```sh
npm start
```

Open [127.0.0.1:4160](http://127.0.0.1:4160) in a browser. The app has no npm dependencies. On Windows, use `npm.cmd start` if PowerShell blocks npm scripts.

## Try a sample case

1. Open **Investigations**, filter by analyte, and open a source excerpt. The values, flags, units, and ranges come from the synthetic fixture.
2. Open **Radiology reports** to compare the original impressions and review any documented follow-up.
3. Open **Case discussion** and ask about the record. The default demo retrieves source excerpts by keyword. The optional MedGemma adapter selects which source excerpts to display.
4. Check off a follow-up item, document a fictional medication draft, or save a learning point. These entries are kept in the current browser and scoped to the selected case. Use only fictional information.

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

The app makes requests only to `127.0.0.1` on that port. It sends the sample case excerpts and the discussion question. The model may select up to six existing source IDs. The app verifies those IDs and renders the original excerpts. If the request fails or the response cannot be validated, the app labels the fallback to keyword search.

With the model server running, use `node scripts/check-medgemma.mjs` to test the full review route. The check requires the local model to select the two dated C-reactive protein results from the fictional persistent cough case. A keyword fallback or an incorrect citation fails the check.

On December 5, 2026, the E4B model passed this check on Windows with LiteRT-LM 0.20.1 and the included CPU profile. It selected the records for 42 and 18 mg/L. The first request took 28.6 seconds. Repeating it through the running app took 27.0 seconds. The model server peaked at 3.60 GB of resident memory across these requests. This measures one synthetic retrieval task on one computer.

## Project status

This prototype uses two built-in synthetic cases. Its medication form records manually entered text for practice. Upcoming work includes document import, evaluation on more synthetic cases, image viewing, and validation of any future clinical or medication-checking workflow. Use the prototype only for software development and education. The repository contains application code and synthetic case fixtures. MedGemma weights are obtained separately under Google’s [HAI-DEF terms](https://developers.google.com/health-ai-developer-foundations/terms).

Run the automated checks with `npm test` or `node --test`. The MedGemma tests use a simulated local response and verify the output contract and fallback.

## License

Application code and synthetic fixtures are available under the [MIT License](LICENSE).
