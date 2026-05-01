# SaaSQuatch Pro — AI-Powered Lead Intelligence

> Built for the Caprae Capital Full Stack Developer interview challenge.

## Live Demo
[Deploy link here — see deployment instructions below]

## Video Walkthrough
[2-minute Loom link here]

---

## What I Built

SaaSQuatch Pro extends the core SaaSQuatch lead generation concept with two AI-powered features:

### 1. AI Lead Scorer
Enter a company name, industry, location, and size. The app calls Claude's API to return:
- An overall lead score (0–100)
- Revenue estimate
- Decision-maker accessibility rating
- Fit score and growth potential
- Personalized tags and a 3-4 sentence outreach analysis

### 2. Personalized Email Generator
Fill in basic lead details and your value proposition. The app generates a fully customized cold outreach email based on tone, type (cold/follow-up/partnership/demo), and desired length. One click copies it to clipboard.

### 3. Pipeline Manager
A filterable, searchable table of all your scored leads. Export to CSV with one click. Score distribution chart included.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Plain CSS (no framework — keeps bundle small) |
| Backend | Python + FastAPI |
| AI | Anthropic Claude API (claude-sonnet-4-20250514) |
| Deploy (frontend) | Vercel |
| Deploy (backend) | Render (free tier) |
| Storage | In-memory / localStorage (MVP) — Supabase-ready |

### Why these choices
- **FastAPI** — async by default, auto-generates OpenAPI docs, trivially easy to deploy on Render
- **React + Vite** — fast HMR, minimal config, deploys as static files on Vercel in seconds
- **Claude API** — structured JSON outputs from the scorer are reliable with Sonnet; no need for a separate embedding model
- **No DB for MVP** — keeping scope tight for 5-hour challenge; Supabase Postgres can be dropped in as a next step

---

## Project Structure

```
saasquatch-pro/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── LeadScorer.jsx
│   │       ├── EmailGenerator.jsx
│   │       └── Pipeline.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.11+
- An Anthropic API key ([get one here](https://console.anthropic.com))

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env

uvicorn main:app --reload --port 8000
```

The API will be live at `http://localhost:8000`. Visit `http://localhost:8000/docs` for auto-generated Swagger UI.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`. API calls proxy to `:8000` via Vite config.

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub, import repo in vercel.com — zero config needed
```

### Backend → Render
1. Create a new Web Service on [render.com](https://render.com)
2. Set build command: `pip install -r requirements.txt`
3. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add `ANTHROPIC_API_KEY` as an environment variable
5. Update the CORS origin in `main.py` to match your Vercel URL

---

## Design Decisions

**Quality over quantity.** With 5 hours, I chose two deeply useful features rather than many shallow ones. Lead scoring and email generation cover the two highest-friction points in any outbound sales workflow: deciding who to reach out to, and what to say.

**AI as a reasoning layer, not a gimmick.** The scorer prompt is carefully engineered to return structured JSON — it doesn't just produce a number, it produces actionable context (outreach priority, decision-maker access, growth tags) that a sales rep can act on immediately.

**No unnecessary dependencies.** Plain CSS instead of Tailwind, no Redux, no ORM. Every line of code has a reason to exist.

---

## If I Had More Time

- Supabase Postgres for persistent lead storage with user auth
- Bulk CSV import — paste a list of company names and score them all at once
- Apollo.io / Hunter.io enrichment API integration for verified emails
- CRM export (HubSpot, Salesforce) via Zapier webhooks
- Caching layer (Redis) for repeated company lookups

---

## Author
Built for Caprae Capital's Full Stack Developer (AI/ML) interview challenge.
