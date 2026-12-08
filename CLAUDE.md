# CLAUDE.md

Instructions for AI coding agents working in this repository.

## Project

- `workflows/`, `scripts/`, `docs/`: the n8n + Ollama (Qwen) + Notion automation. Windows host,
  n8n in Docker on localhost:5678. Workflows are exported and sanitized with
  `scripts/export-workflows.ps1`; never commit credentials, e-mails or Notion IDs.
- The standalone stock snapshot (app, CLI, agent skill) lives in its own repository,
  github.com/platongoktug/stock-snapshot-skill; do not copy it back here.

## Rules

- Commits show only the repository owner. Do not add `Co-Authored-By` lines, "Generated with"
  footers or any other AI attribution to commits or pull requests.
- Work on a branch, never commit directly to `main`.
- Educational tool, not investment advice. No buy/sell/hold wording, price targets, signals,
  forecasts or personalised recommendations anywhere: code, output, docs or examples.
  Analyst ratings and price-target sources are out of scope.
- User-facing docs: English in `README.md`, Turkish in `README.tr.md`.
