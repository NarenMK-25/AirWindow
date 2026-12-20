# Data Trust methodology

**Data Trust Score = 0.40 × Freshness + 0.35 × Geographic relevance + 0.25 × Completeness** (each 0–100)

| Component | Rule (project-defined) |
|---|---|
| Freshness | ≤ 1 h = 100 · 1–4 h falls linearly to 40 · 4–12 h falls to 0 · > 12 h = 0. Older than 3 h (`STALE_AFTER_MINUTES`) raises a *stale* warning. |
| Geographic relevance | ≤ 2 km = 100 · 2–25 km falls to 40 · 25–75 km falls to 0. Over 15 km (`FAR_DISTANCE_KM`) raises a *distant* warning. |
| Completeness | Fraction of 5 fields present: PM2.5, PM10, US AQI, NO₂, ozone. Missing fields are named in the reasons. |

**Bands** (project-defined, *not* an official environmental standard): 80–100 high · 50–79 moderate · 0–49 low.

## What "distance" means here
Open-Meteo returns **model** output for a grid cell. AirWindow measures the distance between the ground and the cell centre the API reports. It is **not** a distance to a physical monitoring station and no station metadata is invented.

## What the score is not
It describes confidence in an observation. It says nothing about whether air is clean or safe.

## Recommendations
`evidence score = air score × (0.5 + 0.5 × trust / 100)`, where `air score = 100 − AQI/2` (clamped). Grounds with trust < 50 are excluded; if none remain, AirWindow says there is insufficient reliable information. Activity thresholds (US AQI, suitable / caution): running 50/100 · cricket 75/125 · outdoor sports 75/125 · walking 100/150. These are heuristics, not medical advice. An activity window is shown only when ≥ 6 hours of Open-Meteo model forecast exist, and is labelled as a model forecast.
