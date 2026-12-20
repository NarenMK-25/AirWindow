# sample-data

`scripts/generate-demo.mjs` writes `frontend/src/assets/demo.json`: five **synthetic** grounds (fresh, distant, stale, incomplete, low-trust)
scored by the real Data Trust Engine. The inputs are invented; nothing here is a measurement. The UI labels it "Demonstration data" wherever it appears.
Regenerate with `cd frontend && npm run demo:data`.

Real grounds live in `backend/src/database/seedLocations.js` and are written to DynamoDB on first read.
