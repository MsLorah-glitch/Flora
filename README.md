# SYSTEM WITNESS™

**Autonomous System Freeze Detection & Recovery Monitor**
_Observe. Detect. Recover._

Enterprise-grade monitoring platform with a production FastAPI backend: live CPU/RAM/disk/network/process telemetry, freeze detection, evidence collection, recovery engine, AI diagnostics, SQLite-backed ticketing, email notifications, and a protected admin dashboard.

The landing page (hero, about, problem/solution, features, architecture, live dashboard, AI diagnostics assistant, tech stack, roadmap, footer) preserves the approved design — the dashboard now streams **live host telemetry** from the backend instead of simulated values.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Hand-rolled CSS design system (dark tech theme, glassmorphism, exact brand tokens) |
| Charts | Chart.js (CDN) |
| Backend | **FastAPI** + Uvicorn (Python 3.10+) |
| Monitoring | psutil (CPU, RAM, disk, network, processes) |
| Database | SQLite (persistent local file) |
| Email | aiosmtplib over SMTP |
| Legacy | Netlify Functions (optional, retained for reference) |

---

## Project structure

```
system-witness/
├── index.html                     Vite HTML entry (fonts + Chart.js CDN)
├── src/
│   ├── main.tsx                   React root
│   ├── App.tsx                    Route switch: "/" main site, "/admin" dashboard
│   ├── index.css                  Full design system (colors, layout, animations)
│   ├── components/
│   │   ├── MainSite.tsx           Renders the approved landing page + real support form
│   │   ├── SupportForm.tsx        Controlled form → POST /api/support
│   │   └── AdminDashboard.tsx     API-key gated ticket viewer
│   └── lib/
│       ├── legacyBehavior.ts      Scroll reveal / KPI counters / live dashboard / AI chat
│       ├── beforeSupportHTML.ts   Original markup (hero → roadmap) as a string
│       └── afterSupportHTML.ts    Original markup (footer) as a string
├── Backend/
│   ├── requirements.txt           Python dependencies
│   ├── run.py                     Uvicorn entrypoint
│   └── app/
│       ├── main.py                FastAPI application
│       ├── config.py              Environment variables (pydantic-settings)
│       ├── database.py            SQLite schema + connection
│       ├── logging_config.py      Rotating file + console logging
│       ├── services/              Monitors, freeze/evidence/recovery engines, AI, email
│       ├── routers/               REST API endpoints
│       └── worker/                Background telemetry collector
├── netlify/functions/             Legacy Node serverless handlers (optional)
├── scripts/dev-full.sh            Run frontend + backend together
├── setup.sh                       One-command local bootstrap
├── .env.example                   All required environment variables
└── package.json
```

---

## Getting started

```bash
chmod +x setup.sh scripts/dev-full.sh
./setup.sh          # installs Node + Python deps, creates .env, prepares .data/
```

or manually:

```bash
npm install
python3 -m venv Backend/.venv
Backend/.venv/bin/pip install -r Backend/requirements.txt
cp .env.example .env   # then fill in real SMTP + admin values
mkdir -p .data
```

### Run it

```bash
npm run dev:full      # frontend + FastAPI backend together (recommended)
npm run dev           # frontend only — http://localhost:5173 (API proxied to :8000 when backend runs)
npm run dev:backend   # FastAPI only — http://localhost:8000
npm run build         # type-checks then builds production bundle to ./dist
npm run preview       # preview the production build locally
```

> Use `npm run dev:full` when testing the support form, live dashboard, and AI diagnostics end-to-end.

Interactive API docs: **http://localhost:8000/docs**

---

## Environment variables

Set these in `.env` at the project root (read by both frontend proxy dev and FastAPI).

| Variable | Purpose |
|---|---|
| `ADMIN_API_KEY` | Required header (`x-admin-key`) to read `/api/tickets` and log into `/admin` |
| `ADMIN_NOTIFICATION_EMAIL` | Where new-ticket alerts are sent |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | SMTP credentials for admin alert + user confirmation emails |
| `DATABASE_PATH` | SQLite file path (default: `.data/witness.db`) |
| `EVIDENCE_DIR` | Freeze evidence JSON snapshots (default: `.data/evidence`) |
| `LOG_FILE` | Rotating application log (default: `.data/witness.log`) |
| `HOST` / `PORT` | FastAPI bind address (default: `0.0.0.0:8000`) |
| `MONITOR_INTERVAL_SECONDS` | Telemetry polling interval (default: `2.0`) |
| `CORS_ORIGINS` | Comma-separated allowed origins for the API |

If SMTP variables are left unset, ticket creation still succeeds — the backend logs a warning and skips sending mail.

**Gmail note:** use a 16-character [App Password](https://myaccount.google.com/apppasswords), not your normal account password.

---

## REST API

### Health
- `GET /api/health` — service status

### Live telemetry
- `GET /api/telemetry/live` — full dashboard payload (CPU, RAM, disk, GPU, network, processes, events, history, health score)
- `GET /api/telemetry/dashboard` — alias of `/live`

### Freeze detection & recovery
- `GET /api/freeze/status` — current freeze detection state
- `GET /api/freeze/events` — recent freeze events
- `POST /api/recovery/trigger` — manual recovery action
- `GET /api/recovery/actions` — recovery action log

### Evidence
- `GET /api/evidence/records` — list captured snapshots
- `GET /api/evidence/records/{id}/download` — download JSON evidence file

### AI diagnostics
- `POST /api/diagnostics/ask` — `{ "question": "..." }` → live telemetry-aware reply

### Support & tickets
- `POST /api/support` — create ticket, send emails, return tracking ID
- `GET /api/tickets` — admin-only ticket list (`x-admin-key` header)

### Admin dashboard API
- `GET /api/admin/dashboard` — tickets + live telemetry summary (admin key required)
- `GET /api/admin/events` — event log stream (admin key required)

#### `POST /api/support`

```json
// request body
{
  "fullName": "Jordan Reyes",
  "email": "jordan@company.com",
  "phone": "+1 555 010 2231",
  "organization": "Acme Corp",
  "deviceName": "WKSTN-04A",
  "os": "Windows 11",
  "category": "System Freeze",
  "priority": "High",
  "description": "Workstation froze during a scheduled backup..."
}
```
```json
// response
{ "success": true, "ticketId": "SW-2026-0001", "message": "Request submitted successfully." }
```

Tracking IDs follow the format: `SW-<year>-<sequence>`.

---

## Admin dashboard

Visit `/admin`, enter the `ADMIN_API_KEY` value from your environment, and review all submitted tickets (name, email, category, priority, OS, timestamp).

---

## Production deployment

**Recommended:** deploy the FastAPI backend on a VM, container, or PaaS with a persistent volume for `.data/witness.db`, and serve the Vite `dist/` build as static files (nginx, Netlify, etc.) with `/api` reverse-proxied to the backend.

The SQLite database persists correctly when the backend runs on durable infrastructure (unlike ephemeral serverless filesystems).

### Frontend-only on Netlify

The legacy `netlify/functions/` handlers remain for static-only Netlify deploys without the Python backend. For full live monitoring, run the FastAPI service alongside the static frontend.

---

## Security notes

- Support-ticket input is validated (required fields, email format) and length-capped server-side.
- Admin endpoints require `ADMIN_API_KEY` via the `x-admin-key` header — never checked into source control.
- SMTP credentials are read from environment variables only.
- CORS is restricted to configured origins; the Vite dev server proxies `/api` same-origin during local development.
