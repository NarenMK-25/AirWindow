# AirWindow – project write-up

**The problem.** Outdoor decisions for training and sport rely on an AQI number. That number may be stale, describe a place far from the ground, or lack pollutants. Apps rarely say so, so a "good" reading can be quietly unreliable.

**Why AQI dashboards fall short.** They answer "what is the number?" but not "should I rely on it for *this* ground, *now*?"

**Our solution.** AirWindow compares several grounds and keeps three things separate: the air quality, the confidence in the observation, and the activity recommendation. A high trust score never implies clean air.

**Innovation: the Data Trust Engine.** A documented, explainable score: 40 % freshness, 35 % geographic relevance, 25 % completeness. Every component, deduction and warning is shown; alerts and recommendations are generated from these results ("Ground C looks favourable, but the observation is four hours old. Confidence is reduced."). Locations with trust below 50 are excluded from recommendations, and the app says so when nothing reliable remains. The interface makes trust visible: concentric Trust Lens rings, and "frosted" location panes that fog as confidence falls.

**How AWS is used.** Lambda hosts all backend logic (routing, scoring, recommendations, error handling). API Gateway exposes six GET endpoints with CORS and throttling. DynamoDB stores locations, hourly observations and trust snapshots and powers history and the cached-data fallback. SAM deploys everything with a least-privilege IAM policy; Amplify hosts the React app.

**Honest data handling.** Open-Meteo provides model-based estimates, not station readings; the app says so, measures distance to the model grid cell, and labels every screen live, cached or demonstration. Forecast-based activity windows appear only when the API supplies forecast hours.

**Impact.** Helps school and club coaches, runners and community groups avoid over-trusting a single number, and encourages better monitoring coverage by exposing where data is weak.

**Limitations & next steps.** Model estimates are coarse (grid cells ~ several km). Next: blend in physical station networks with real station metadata, per-user alert subscriptions, scheduled ingestion (EventBridge) for denser history, and calibration of the trust curves against station data.

**AI tools used.** Claude as AI coding assistant; ChatGPT for planning where applicable. Generated code was reviewed, tested and integrated by the team.
