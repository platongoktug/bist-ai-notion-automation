# CLAUDE.md

Instructions for AI coding agents working in this repository.

## Project

- `workflows/`, `scripts/`, `docs/`: the n8n + Ollama (Qwen) + Notion automation. Windows host,
  n8n in Docker on localhost:5678. Workflows are exported and sanitized with
  `scripts/export-workflows.ps1`; never commit credentials, e-mails or Notion IDs.
- `skill/`: standalone agent skill (SKILL.md) for BIST + US stock snapshots. Python 3.8+,
  standard library only. Entry point `skill/scripts/snapshot.py`, logic in `skill/scripts/snaplib/`.

## Rules

- Commits show only the repository owner. Do not add `Co-Authored-By` lines, "Generated with"
  footers or any other AI attribution to commits or pull requests.
- Work on a branch, never commit directly to `main`.
- `skill/` stays dependency-free (no pip packages).
- Run before every commit: `python -m unittest discover -s skill/tests -v`. All tests must pass.
  Every bug fix gets a regression test with a fixture in `skill/tests/test_snapshot.py`.
- Live check after source changes: `python skill/scripts/snapshot.py THYAO AKBNK --no-cache`
  and `python skill/scripts/snapshot.py --market us AAPL MSFT --no-cache`; every entry in
  `sources_status` should be ok (optional-key sources may say "skipped").
- Educational tool, not investment advice. No buy/sell/hold wording, price targets, signals,
  forecasts or personalised recommendations anywhere: code, output, docs or examples.
  Analyst ratings and price-target sources are out of scope.
- Every number shown must keep its source. A failing source is reported in `sources_status`,
  never filled with guesses.
- Scoring changes must update `skill/reference/scoring.md` and its tests in the same commit.
- New data sources must be documented in `skill/reference/sources.md` (endpoint, data,
  official or unofficial, key needed or not).
- User-facing docs: English in `README.md`/`skill/`, Turkish in `README.tr.md`.
