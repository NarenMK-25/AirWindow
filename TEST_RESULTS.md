# Test results

## Executed in the build sandbox
| Check | Result |
|---|---|
| `cd backend && npm test` (Node 22 test runner) | **16 / 16 passed** |
| `cd frontend && npm run build` (Vite production build) | **Succeeded** |
| `node scripts/generate-demo.mjs` | Ran; produced 5 scored synthetic locations |

What the 16 tests cover: score weights and arithmetic; missing data lowers confidence; old data raises a stale warning; distant data raises a warning; categories; input validation (400/404); routing (404); history retrieval; recommendation reasoning present; upstream failure with no cache is handled without crashing; upstream failure falls back to cached data that ages, warns and raises a critical alert.

**Important:** these tests use an in-memory store and a *stubbed* network (fake Open-Meteo responses). They verify the logic, not live services.

## NOT executed (the sandbox had no AWS credentials and could not reach Open-Meteo)
Run these yourself and record the results before claiming them:
- [ ] Live Open-Meteo response returns usable PM2.5 / PM10 / US AQI for all four seeded grounds
- [ ] `sam deploy` succeeds; `/api/health` reports `database.store = "dynamodb"`
- [ ] `/api/dashboard` writes items (check DynamoDB console → table → Explore items)
- [ ] API Gateway CORS accepts the Amplify origin
- [ ] Frontend renders against the live API (and screenshots captured)
- [ ] Amplify build and hosting
- [ ] Visual/responsive review in a browser (not done here)
