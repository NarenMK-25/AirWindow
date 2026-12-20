# AirWindow – Trust-Aware Outdoor Activity Intelligence

> **Don't just check the air. Check whether the data deserves your trust.**

Built for **AWS Winter Hacks – Environmental Hacks** · Category: Environmental Technology / Smart Cities / AI-assisted decision support.

## Problem
Air-quality apps show an AQI but rarely say how reliable it is *for your ground*: it may be hours old, come from far away, or be missing pollutants. Students, athletes and coaches then decide on incomplete evidence.

## Solution
AirWindow compares several outdoor locations and attaches an **explainable Data Trust Score** to each reading, kept separate from the air quality itself and from the activity recommendation.

## Innovation – the Data Trust Engine
`Trust = 0.40 × Freshness + 0.35 × Geographic relevance + 0.25 × Completeness` (details: [docs/DATA_TRUST_METHODOLOGY.md](docs/DATA_TRUST_METHODOLOGY.md)).
Every component, deduction and warning is visible. Bands (80+ high, 50–79 moderate, <50 low) are project-defined, not an official standard. A high score never means clean air.

**UI signature – the Trust Lens & frosted glass:** three concentric rings show freshness, distance and completeness; location "windows" fog over and their AQI number softens as trust falls.

## Features
Overview dashboard · multi-location comparison (sort by AQI or trust) · trust analysis with a live simulator · activity planner (cricket, running, walking, outdoor sports) · historical analytics · explainable alerts · source/status labels (live / cached / demonstration) · loading, empty and error states.

## Data integrity
Source: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) – **model-based** estimates (CAMS), *not* physical station readings. "Distance" = ground → model grid cell. No station data, timestamps or forecasts are invented. An activity window appears only when the API supplies forecast hours, and is labelled a model forecast. The **Demo sample** mode uses clearly labelled synthetic data so the UI can be previewed offline.

## Stack
React 18 · Vite · JavaScript · Recharts · Lucide React · Node.js 20 · AWS Lambda · Amazon API Gateway (HTTP API) · Amazon DynamoDB · AWS SAM · AWS Amplify (hosting). See [docs/AWS_ARCHITECTURE.md](docs/AWS_ARCHITECTURE.md).

## Run locally (Windows PowerShell)
Open **three** PowerShell windows (Node.js 20+ required).
```powershell
# Terminal 1 – backend (in-memory store, real Open-Meteo calls)
cd AirWindow\backend
npm run dev            # http://localhost:3001/api/health

# Terminal 2 – frontend
cd AirWindow\frontend
npm install
copy ..\.env.example .env.local     # contains VITE_API_URL=http://localhost:3001
npm run dev            # http://localhost:5173
```
No backend? Leave `VITE_API_URL` empty and the app opens in **Demo sample** mode.

## Deploy to AWS
Prerequisites: AWS account, [AWS CLI](https://aws.amazon.com/cli/), [SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html). Configure credentials with `aws configure` (never paste keys into chat or commit them).
```powershell
# Terminal: PowerShell, folder AirWindow
sam validate --template-file infrastructure\template.yaml
sam build    --template-file infrastructure\template.yaml
sam deploy   --guided          # stack name e.g. airwindow, pick your region, accept defaults
```
Copy the `HttpApiUrl` output, then verify:
```powershell
Invoke-RestMethod "$env:API/api/health"        # after: $env:API = "<HttpApiUrl>"
Invoke-RestMethod "$env:API/api/dashboard"
```
Point the frontend at it: put `VITE_API_URL=<HttpApiUrl>` in `frontend\.env.local` (or in the Amplify environment variables), then host with Amplify (connect the Git repo; `frontend/amplify.yml` is included). Afterwards redeploy with `--parameter-overrides AllowedOrigin=https://<your-amplify-domain>` to tighten CORS.

## API
All `GET`, JSON. Errors: `{ "error": { "code", "message" } }` with 400 / 404 / 405 / 502 / 500.
| Endpoint | Parameters | Returns |
|---|---|---|
| `/api/health` | – | status + DynamoDB reachability |
| `/api/locations` | – | configured grounds |
| `/api/dashboard` | – | summary KPIs, alerts, scored locations, default recommendation |
| `/api/compare` | `sort=aqi\|trust` | scored locations + alerts |
| `/api/recommendations` | `activity=cricket\|running\|walking\|outdoor_sports` | preferred ground, reasoning, window (if supported), cautions |
| `/api/history` | `location` (required), `hours` 1–168 | stored hourly series + trust snapshots |

## Tests
```powershell
cd AirWindow\backend ; npm test
```
See [TEST_RESULTS.md](TEST_RESULTS.md) for what was executed and what still needs your AWS account.

## Screenshots
Add your own after running the app: `docs/screenshots/overview.png`, `compare.png`, `trust.png`, `planner.png`, `history.png`. (None are included because none were captured during generation.)

## Attribution & AI disclosure
See [ATTRIBUTION.md](ATTRIBUTION.md). Claude (and ChatGPT for planning) assisted; generated code must be reviewed, tested and integrated by the team.
