# Demo script – target 2:45 (≈ 370 spoken words, pace ~135 wpm)

Record with the **Live AWS** mode on. If a segment shows demo data, say so on camera.

| Time | On screen | Voice-over |
|---|---|---|
| 0:00–0:15 | Title card, then Overview | "Air-quality apps show a number. They don't tell you if it's three hours old, or measured far from your ground. AirWindow checks whether the data deserves your trust." |
| 0:15–0:40 | Overview: hero, KPI strip, source banner | "This is live data, labelled as model-based from Open-Meteo, not station readings. Here are average AQI, PM2.5, PM10, the latest observation time and the overall data quality." |
| 0:40–1:10 | Compare page; toggle *Cleanest AQI first* → *Most trusted first* | "Four real grounds, compared side by side with coordinates, AQI, PM, grid distance, observation age and a Data Trust Score. Sort by cleanest air, then by most trusted. The lowest AQI isn't always the best evidence." |
| 1:10–1:45 | Trust page: Trust Lens, formula, reasons; drag simulator | "Trust is forty percent freshness, thirty-five geographic relevance, twenty-five completeness. Every point lost is explained. Watch the simulator: age the observation to four hours and the score drops and a stale warning appears. A high score means a dependable reading, never clean air." |
| 1:45–2:10 | Planner: choose Cricket, show reasoning and window/note | "Choose cricket practice. AirWindow recommends a ground, explains why, and lists cautions. It only suggests a time window when the model supplies forecast hours; otherwise it compares current conditions and says so." |
| 2:10–2:30 | AWS console: API Gateway route, Lambda, DynamoDB items; then `Invoke-RestMethod .../api/health` | "Behind this is real AWS: API Gateway calls a Lambda function, which scores the data and reads and writes DynamoDB. Here are the stored observations, and the health endpoint confirming the database." |
| 2:30–2:45 | Overview with frosted panes | "AirWindow: don't just check the air. Check whether the data deserves your trust." |

Tip: do one extra Refresh before recording so the History page has snapshots to show.
