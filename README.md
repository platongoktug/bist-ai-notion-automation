# BIST AI Notion Automation

**English** · [Türkçe](README.tr.md)

A self-hosted automation stack that tracks Borsa İstanbul (BIST) stocks and market news and writes everything into Notion. It runs on **n8n** in Docker, analyses data with a **local LLM (Qwen via Ollama)**, and uses **Notion** as the dashboard and the control panel.

No paid APIs, no cloud LLM: market data comes from public sources and the model runs on your own machine.

> ⚠️ This project is a learning and decision-support tool. It does **not** give investment advice, buy/sell signals or price targets.

## What it does

| Workflow | Trigger | What happens |
|---|---|---|
| **Hisse Temel Analiz → Notion** (stock fundamentals) | Every 6 hours | Picks Notion rows marked *Analiz Talebi = ✓* and *Analiz Durumu = Bekliyor*, pulls price, market cap, P/E, P/B, EV/EBITDA, ROE and net margin from TradingView's scanner, computes a rule-based score (0–100) and risk level, asks Qwen for a short cautious commentary in structured JSON, validates it and writes the result back to Notion. |
| **BIST Fiyat Alarmı → Notion** (price alerts) | Every hour | For every watched stock, checks the latest price against its lower/upper alert levels and sets *Fiyat Sinyali* (Normal / Alt Alarm / Üst Alarm). |
| **Borsa Haber Takibi → Notion** (market news) | RSS, hourly | Google News search for Borsa İstanbul, BIST 100, KAP, SPK and TCMB headlines; de-duplicates against Notion and adds new items. |
| **Investing Hisse Haberleri → Notion** | RSS, hourly | Investing.com stock news; Qwen writes a short summary and importance level before saving. |
| **Haber Takibi → Notion** | RSS, hourly | General AI news feed into the same news database. |
| **n8n Hata Bildirimi → Notion** (error log) | Error trigger | Any failed workflow creates a task in Notion so nothing breaks silently. |

## Architecture

```
 TradingView scanner ─┐                         ┌─> Notion: Hisse Temel Analiz
 Google News / RSS ───┼──> n8n (Docker) ──┬─────┼─> Notion: Gündem (news)
                      │                   │     └─> Notion: Görevler (errors)
                      │                   ▼
                      │        Ollama on host (qwen3.5:4b)
                      │        http://host.docker.internal:11434
```

Design choices:

- **Deterministic score, LLM for words only.** The fundamental score and risk level come from fixed rules in a Code node. Qwen only writes the commentary and is told to return the same score unchanged, so the numbers stay reproducible.
- **Structured output.** Ollama's `format` JSON schema plus a validation step; invalid model output fails loudly instead of writing junk to Notion.
- **Notion as the control panel.** You request an analysis by ticking a checkbox; status moves *Bekliyor → Veri Toplanıyor → Tamamlandı*.
- **Errors are tracked.** A dedicated error workflow logs failures as Notion tasks.

## Tech stack

n8n · Docker · Ollama · Qwen 3.5 (4B, Q4_K_M) · Notion API · TradingView scanner · RSS · JavaScript

## Setup

**Requirements:** Docker Desktop, [Ollama](https://ollama.com), a Notion account.

1. **Pull the model**
   ```bash
   ollama pull qwen3.5:4b
   ```
2. **Start n8n**
   ```bash
   cp .env.example .env      # set N8N_ENCRYPTION_KEY
   docker compose up -d
   ```
   Open http://localhost:5678 and create the owner account.
3. **Create the Notion databases** listed in [docs/notion-schema.md](docs/notion-schema.md) and share them with a Notion integration ([how-to](https://developers.notion.com/docs/create-a-notion-integration)).
4. **Import the workflows**
   ```bash
   docker exec n8n n8n import:workflow --separate --input=/workflows
   ```
5. In n8n, add a **Notion API** credential, open each workflow, select it on the Notion nodes and pick your databases (they are set to `YOUR_NOTION_DATABASE_ID`).
6. Activate the workflows.

## Repository layout

```
workflows/            exported n8n workflows (credentials and IDs removed)
docs/notion-schema.md Notion database properties the workflows expect
docker-compose.yml    n8n service with access to Ollama on the host
.env.example          environment variables
```

## Roadmap

- Add official financial statements (KAP) to the fundamentals step
- Sector averages for relative valuation
- Weekly summary page in Notion

## License

MIT — see [LICENSE](LICENSE).
