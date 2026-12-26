# Changelog

All notable changes to `wardfolio-lab` are documented in this file.

## [Unreleased]

### Added
- Lab trend charts in Investigations, with the reported reference range, report flags, change since the first result, and a link from each point to its source.
- Highlighting of words that match the question in Case discussion excerpts, and report titles on report excerpts.
- Three synthetic cases (WF-004 to WF-006), each with labs on three dates.

### Changed
- Evaluation set grown from 17 to 68 questions, with a new `dated` type for questions about one date. Keyword search scores `35/68` (`0.61` Mean F1). On the original 17 it still scores `11/17`.
- Keyword search recognizes TSH and free T4.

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
