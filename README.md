# Kula Screen

AI-powered resume screening for [Kula](https://kula.ai) — score candidates against job descriptions using Claude, review results in a web dashboard, and advance top picks back into your ATS.

```
+-----------+        +---------------------+        +----------------+
|  Kula ATS |  <-->  |    Kula Screen      |  <-->  |  Claude Code   |
|           |        |                     |        |  (AI scoring)  |
| candidates|        |  Express API :3000  |        |                |
| resumes   |        |  Web UI     :5173   |        |  /screen-kula  |
| jobs      |        |  sessions/  folder  |        |                |
+-----------+        +---------------------+        +----------------+
```

## What it does

1. **Pull candidates** — fetch job descriptions and applicant resumes from Kula's API
2. **Score with AI** — Claude reads every resume against the role criteria and scores on a rubric
3. **Review in browser** — ranked results with score breakdowns, reasoning, and evidence
4. **Advance candidates** — move top picks to the next hiring stage in Kula, right from the dashboard

## Quick start

### Prerequisites

- [Node.js](https://nodejs.org) v22+
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (`npm i -g @anthropic-ai/claude-code`)
- A Kula API key (Settings → API Keys in your Kula dashboard)

### Install

```bash
git clone https://github.com/lnk1729/kula-screen.git
cd kula-screen
npm install
cp .env.example .env
```

Edit `.env` and add your Kula API key:

```
PORT=3000
KULA_API_KEY=kula_pk_your_key_here
```

### Run

```bash
npm run dev
```

This starts the API server (`:3000`) and web UI (`:5173`). Open **http://localhost:5173**.

## Usage

### 1. Create a session

In the web UI, click **New Session**, pick a job, and optionally filter by stage. The app fetches candidates and parses resumes automatically.

### 2. Add filters (optional)

While the session builds, add custom screening criteria — e.g. "must have US work experience" or "prefer Gainsight certification". These are factored into scoring.

### 3. Score

Open Claude Code in the project directory and run the slash command:

```
claude
/screen-kula <session-id>
```

Claude scores every candidate on four weighted criteria:

| Criterion | Weight |
|---|---|
| Required Skills | 35% |
| Experience | 30% |
| What We're Looking For | 20% |
| Education | 15% |

Each criterion is scored 0–10 (5 = meets the bar). Results are saved and appear in the dashboard.

### 4. Review & advance

Open the results page to see ranked candidates with scores, recommendations, and detailed reasoning. Use the **Advance** dropdown to move candidates to the next stage in Kula.

## Project structure

```
.claude/commands/       # Slash commands (scoring prompt)
src/
  client/               # React frontend (Vite)
    pages/              # Dashboard, Results, Docs, etc.
    components/         # ScoreBadge, AdvanceDropdown
  server/               # Express API
    kula/               # Kula API client & session builder
    routes/             # API endpoints
    parser/             # PDF/DOCX resume parser
  shared/               # TypeScript types shared between client & server
sessions/               # Generated at runtime (gitignored)
```

## Built with

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) — AI agent for resume scoring
- [Kula API](https://kula.ai) — ATS integration
- [Express](https://expressjs.com) + [Vite](https://vite.dev) + [React](https://react.dev)
- [Pico CSS](https://picocss.com) — minimal styling
- [unpdf](https://github.com/nicolo-ribaudo/unpdf) — PDF text extraction

## License

MIT + [Commons Clause](https://commonsclause.com) — free to use, modify, and share, but you can't sell it. See [LICENSE](LICENSE).
