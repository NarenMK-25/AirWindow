# AWS architecture

```
Browser (React, hosted on AWS Amplify)
   │  HTTPS GET /api/*
   ▼
Amazon API Gateway (HTTP API, CORS, throttling 10 rps / burst 20)
   ▼
AWS Lambda  airwindow-api  (Node.js 20, arm64)
   ├── Open-Meteo Air Quality API   (live fetch, 8 s timeout)
   ├── Data Trust Engine + recommendations + alerts
   └── Amazon DynamoDB  (locations · hourly observations · trust snapshots)
```

## Request flow (`GET /api/dashboard`)
1. Lambda loads locations from DynamoDB (seeds them on first call).
2. For each location it calls Open-Meteo (current values, 3 days of past hourly values, 2 days of model forecast).
3. Past hourly values are written to DynamoDB (idempotent: key = location + timestamp) and a trust snapshot is stored.
4. Each observation is scored, alerts and the default recommendation are generated, JSON is returned.
5. If Open-Meteo fails, the newest stored observation is returned with `dataStatus: "cached"`; its age feeds the score so it loses trust and raises a stale warning.

## DynamoDB (single table, on-demand billing, TTL 30 days)
| Item | PK | SK |
|---|---|---|
| Location | `LOCATIONS` | `LOC#<id>` |
| Observation | `LOC#<id>` | `OBS#<ISO time>` |
| Trust snapshot | `LOC#<id>` | `SNAP#<ISO fetch time>` |

## IAM
The function role allows only `dynamodb:GetItem, PutItem, Query, BatchWriteItem` on this one table (plus the basic Lambda logging policy SAM adds).

## Cost
Pay-per-request DynamoDB, HTTP API and Lambda are all inside the free tier for demo-scale traffic. Each dashboard call makes one Open-Meteo request per location; Open-Meteo’s free tier is for non-commercial use.
