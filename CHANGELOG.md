# Changelog

All notable changes to `wardfolio-lab` are documented in this file.

## [0.1.0] - 2026-12-16

### Added
- Zero-dependency Node.js 22+ local-first synthetic general medicine case workspace (`server.mjs`, `review.mjs`).
- Three built-in synthetic clinical cases with strict cited source-ID verification.
- Model adapters for xAI Grok (`scripts/check-grok.mjs`) and local MedGemma 2 E4B via LiteRT-LM (`scripts/check-medgemma.mjs`).
- 17-question citation evaluation benchmark (`eval/questions.mjs`, `scripts/compare-models.mjs`) with per-question-type breakdown (`direct`, `paraphrase`, `absent`).
- Offline unit test suite (`npm test` / `node --test`) verifying adapter requests, citation output contracts, fallback behavior, and server-side key isolation.
- GitHub Actions CI workflow (`.github/workflows/test.yml`) running unit tests and keyword evaluation on pushes and pull requests.
- Maintainer governance documentation (`CONTRIBUTING.md`, `SECURITY.md`, issue templates, and pull request template).

### Improved
- Keyword retrieval filters out visit notes for imaging/radiology questions and drops low-scoring matches (`<= 50%` of top score), improving baseline exact match from `9/17` (`0.66` Mean F1) to `11/17` (`0.69` Mean F1, `7/7` direct).
