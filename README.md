# BIST AI Notion Automation

**English** · [Türkçe](README.tr.md)

A self-hosted automation stack that tracks Borsa İstanbul (BIST) stocks, a personal portfolio and market news, and writes everything into Notion. It runs on **n8n** in Docker, uses a **local LLM (Qwen 3.5 9B via Ollama)** for commentary, and uses **Notion** as both the dashboard and the control panel.

No paid APIs, no cloud LLM: market data comes from public sources and the model runs on your own machine.

> ⚠️ This project is a learning and decision-support tool. It does **not** give investment advice, buy/sell signals or price targets.

## What it does

| Workflow | Schedule | What happens |
|---|---|---|
| **Hisse Temel Analiz** (fundamentals) | Every 6 h | For each stock you tick in Notion: pulls valuation, profitability, RSI and 50/200-day averages, compares P/E, P/B and ROE with **sector medians**, computes a rule-based score (0–100) and risk level, asks Qwen for a cautious structured commentary, validates it, writes it back and saves an **X post draft**. Failures are written to the row (`Hata` + message) instead of leaving it stuck. |
| **BIST Fiyat Alarmı** (price alerts) | Hourly, weekdays 10:05–18:05 | One batched request for every watched stock; updates price, RSI and signal, and opens an alert page **only when the signal changes**. |
| **Gün Sonu Raporu** (end of day) | Weekdays 18:30 | Stores the day's close in **Fiyat Geçmişi**, updates **Portföy** (P/L, weights), and writes a **Günlük Özet** page: alerts, completed analyses, news and a Qwen summary with things to watch tomorrow. |
| **Borsa Haber Takibi** | RSS, hourly | Google News for Borsa İstanbul, BIST 100, KAP, SPK, TCMB; de-duplicated by URL. |
| **Investing Hisse Haberleri** | RSS, hourly | Investing.com stock news with a validated Qwen summary, impact and importance. |
| **Haber Takibi** | RSS, hourly | General AI news. |
| **n8n Hata Bildirimi** | Error trigger | Any failed workflow becomes a task in Notion. |

## Architecture

```
 TradingView scanner ─┐                               ┌─> Hisse Temel Analiz ─┐
 Google News / RSS ───┼──> n8n (Docker) ─────┬────────┼─> Fiyat Geçmişi      │
                      │                      │        ├─> Portföy             ├─ Notion
                      │                      ▼        ├─> Günlük Özet         │
                      │       Ollama on host (qwen3.5:9b)  ├─> X Taslakları   │
                      │       host.docker.internal:11434   └─> Gündem, Görevler┘
```

Design choices:

- **Numbers from rules, words from the LLM.** Scores, risk levels, sector medians and portfolio math are computed in Code nodes *before* the model is called; Qwen only explains them and cannot change them.
- **Structured, validated output.** Ollama's JSON-schema `format`, then a validation step. In analysis an invalid answer marks the row as `Hata`; in news the item is still saved, without a summary.
- **Notion as the control panel.** Tick *Analiz Talebi* to request an analysis; tick *İzleme Aktif* to watch a stock; add rows to *Portföy* to track holdings.
- **Quiet alerts.** Alerts fire once per signal change and only during market hours.
- **Nothing breaks silently.** All scheduled workflows report to the error workflow.

## Tech stack

n8n 2.35 · Docker · Ollama · Qwen 3.5 9B · Notion API · TradingView scanner · RSS · JavaScript · PowerShell

## Setup

**Requirements:** Docker Desktop, [Ollama](https://ollama.com), a Notion account. A GPU with ~8 GB VRAM is enough for the 9B model (the 4B model also works).

1. Pull the model: `ollama pull qwen3.5:9b`
2. Start n8n: `docker compose up -d`, open http://localhost:5678 and create the owner account.
3. Create the Notion databases in [docs/notion-schema.md](docs/notion-schema.md) and share them with a Notion integration ([how-to](https://developers.notion.com/docs/create-a-notion-integration)).
4. Replace the `YOUR_..._ID` placeholders in `workflows/*.json` with your database IDs (table in the schema doc), then import:
   ```bash
   docker exec n8n n8n import:workflow --separate --input=/workflows
   ```
5. In n8n add a **Notion API** credential, select it on every Notion / HTTP node that uses Notion, set *n8n Hata Bildirimi* as the error workflow, and activate the workflows.

## Maintenance

```powershell
scripts\backup.ps1            # tar the n8n_data volume to ~/Backups/n8n (keeps 8)
scripts\export-workflows.ps1  # export from n8n and sanitize into ./workflows
```

`export-workflows.ps1` removes credentials, e-mails and Notion IDs (map your IDs to placeholders in an untracked `notion-ids.local.json`) and refuses to finish if anything personal is left.

## Agent skill (no n8n needed)

[`skill/`](skill/) is a standalone version for AI coding agents (Claude Code, Codex, Cursor…):
type a BIST or US ticker and get a sourced snapshot from TradingView, Yahoo Finance,
İş Yatırım, KAP and SEC EDGAR, with a transparent rule-based score. Python standard library
only, no Docker, no local model, no Notion.

```bash
python3 skill/scripts/snapshot.py THYAO --format md
python3 skill/scripts/snapshot.py --market us AAPL --format md
python3 skill/scripts/snapshot.py --index BIST30 --sort pe --format md
python3 skill/scripts/snapshot.py THYAO AAPL --format html --out report.html
```

Also: quarterly figures with YoY and TTM, watchlists, BIST index screens, change tracking
between runs and an HTML report with charts. See [skill/README.md](skill/README.md).

## Repository layout

```
workflows/            sanitized n8n workflows
docs/notion-schema.md Notion databases and properties
scripts/              backup, export and sanitize helpers
docker-compose.yml    pinned n8n service with access to Ollama on the host
skill/                standalone agent skill (SKILL.md) for BIST + US snapshots
```

## Roadmap

- Use the skill's statement data (İş Yatırım / KAP) in the n8n fundamentals step
- Charts from the price history
- Optional Telegram notifications

## License

MIT — see [LICENSE](LICENSE).
