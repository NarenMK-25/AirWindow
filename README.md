
# AirWindow 🌿
### Trust-Aware Outdoor Activity Intelligence

> Don't just check the air. Check whether the data deserves your trust.

![AWS](https://img.shields.io/badge/AWS-Serverless-FF9900?logo=amazonwebservices&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![DynamoDB](https://img.shields.io/badge/Amazon-DynamoDB-4053D6?logo=amazondynamodb&logoColor=white)
![Amplify](https://img.shields.io/badge/AWS-Amplify-FF9900?logo=awsamplify&logoColor=white)
![Hackathon](https://img.shields.io/badge/AWS-Winter%20Hacks%202026-blue)

Built for **AWS Winter Hacks 2026 – Environmental Hacks**.

🌐 **Live Application:** [Launch AirWindow](https://airwindow-8rrsbk.amplify.app/)

---

## Table of Contents

- [About AirWindow](#about-airwindow)
- [Problem Statement](#problem-statement)
- [Our Solution](#our-solution)
- [Data Trust Engine](#data-trust-engine)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [AWS Services and Open-Source Tools](#aws-services-and-open-source-tools)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [AWS Deployment](#aws-deployment)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Data Integrity and Limitations](#data-integrity-and-limitations)
- [Future Enhancements](#future-enhancements)
- [Team](#team)
- [Acknowledgements](#acknowledgements)

---

## About AirWindow

AirWindow is a trust-aware environmental intelligence platform designed to help students, athletes, coaches, fitness enthusiasts and communities make better-informed outdoor activity decisions.

The platform goes beyond conventional Air Quality Index (AQI) monitoring by evaluating the reliability of the underlying environmental information.

By combining air-quality analytics, explainable confidence scoring, location comparison and activity-specific recommendations, AirWindow helps users understand both environmental conditions and the quality of the evidence behind them.

---

## Problem Statement

Traditional air-quality applications primarily display AQI values without adequately communicating whether the available information is recent, geographically relevant or complete.

Consider the following example:

| Parameter | Ground A | Ground B |
|---|---:|---:|
| AQI | 45 | 70 |
| Data Age | 4 hours | 15 minutes |
| Data Confidence | Potentially reduced | Potentially higher |

A conventional AQI-based decision might favour Ground A because of its lower AQI.

However, an outdated reading may not reflect the current environmental conditions.

This creates a critical gap between displaying environmental information and helping users understand whether that information is reliable enough to inform their decisions.

---

## Our Solution

AirWindow addresses this challenge through an explainable Data Trust Engine that evaluates environmental information independently of its AQI value.

The platform enables users to:

- Compare air-quality conditions across multiple outdoor locations.
- Understand the freshness of available data.
- Evaluate geographic relevance.
- Identify missing environmental parameters.
- Understand the reasons behind reduced data confidence.
- Explore activity-specific recommendations and historical trends.

AirWindow keeps three concepts separate:

1. Air Quality – How polluted is the air?
2. Data Trust – How reliable is the available information?
3. Activity Recommendation – What does the available evidence suggest about outdoor activity planning?

---

## Data Trust Engine

The Data Trust Engine is the core innovation of AirWindow.

It calculates a weighted confidence score using three parameters:

| Parameter | Weight | Description |
|---|---:|---|
| Data Freshness | 40% | Evaluates the age of the available data |
| Geographic Relevance | 35% | Evaluates the distance between the selected location and the model grid point |
| Data Completeness | 25% | Evaluates the availability of essential air-quality parameters |

### Scoring Formula

```text
Data Trust Score = (0.40 × Freshness)
                 + (0.35 × Geographic Relevance)
                 + (0.25 × Completeness)
```

Each component is normalised to a score between 0 and 100.

### Trust Classification

| Score | Classification |
|---|---|
| 80–100 | High Confidence |
| 50–79.9 | Moderate Confidence |
| Below 50 | Low Confidence |

### Trust Lens

The Trust Lens provides an interactive visual representation of the three scoring parameters through concentric progress rings.

Users can inspect individual component scores, deductions and warnings rather than relying on an unexplained numerical result.

> The Data Trust Score is a project-defined heuristic. A high confidence score indicates stronger confidence in the available information, not necessarily clean or safe air.

Detailed methodology: [Data Trust Methodology](docs/DATA_TRUST_METHODOLOGY.md)

---

## Key Features

### Environmental Intelligence Dashboard

- Displays AQI and key pollutant concentrations.
- Presents location-specific environmental information.
- Highlights confidence scores and environmental alerts.

### Multi-Location Comparison

- Compares multiple outdoor locations.
- Supports sorting by AQI or Data Trust Score.
- Helps users understand trade-offs between air quality and data reliability.

### Interactive Trust Analysis

- Visualises freshness, geographic relevance and completeness.
- Provides explainable score deductions.
- Includes an interactive trust-score simulator.

### Outdoor Activity Planner

Supports activity-specific recommendations for:

- Cricket
- Running
- Walking
- Outdoor sports

Forecast-based activity windows are displayed when sufficient forecast data is available.

### Historical Analytics

- Displays historical air-quality observations.
- Visualises environmental trends.
- Tracks changes in data confidence over time.

### Data Reliability and Fault Tolerance

- Clearly distinguishes live, cached and demonstration data.
- Supports cached observations during external API failures.
- Identifies outdated and incomplete information.
- Provides loading, empty and error states.

---

## System Architecture

AirWindow follows a serverless cloud-native architecture.

```mermaid
flowchart TD
    A["Users"] --> B["React + Vite Frontend"]
    B --> C["AWS Amplify Hosting"]
    C <-->|HTTPS REST API| D["Amazon API Gateway"]
    D <--> E["AWS Lambda - Node.js"]
    E <--> F["Amazon DynamoDB"]
    E <--> G["Open-Meteo Air Quality API"]
    E --> H["Amazon CloudWatch"]

    I["AWS SAM + CloudFormation"] -.-> D
    I -.-> E
    I -.-> F
    J["AWS IAM"] -.-> E
    K["Amazon S3 - Deployment Artifacts"] -.-> I
```

### Application Workflow

1. Users access the AirWindow frontend hosted on AWS Amplify.
2. The frontend sends HTTP requests to Amazon API Gateway.
3. API Gateway invokes the AWS Lambda backend.
4. Lambda retrieves environmental information from Open-Meteo.
5. The Data Trust Engine calculates explainable confidence scores.
6. Lambda processes activity recommendations and environmental alerts.
7. Environmental observations and trust-score snapshots are stored in Amazon DynamoDB.
8. The processed response is returned to the frontend.
9. Amazon CloudWatch supports backend logging and troubleshooting.

### AWS Deployment Regions

| Component | AWS Region |
|---|---|
| AWS Lambda | Asia Pacific – Mumbai (ap-south-1) |
| Amazon API Gateway | Asia Pacific – Mumbai (ap-south-1) |
| Amazon DynamoDB | Asia Pacific – Mumbai (ap-south-1) |
| AWS CloudFormation | Asia Pacific – Mumbai (ap-south-1) |
| AWS Amplify | US East – Ohio (us-east-2) |

Detailed architecture: [AWS Architecture Documentation](docs/AWS_ARCHITECTURE.md)

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Data Visualisation | Recharts |
| Icons | Lucide React |
| Backend | Node.js |
| Serverless Computing | AWS Lambda |
| API Management | Amazon API Gateway |
| Database | Amazon DynamoDB |
| Frontend Hosting | AWS Amplify |
| Infrastructure Automation | AWS SAM, CloudFormation |
| Access Management | AWS IAM |
| Monitoring | Amazon CloudWatch |
| Deployment Storage | Amazon S3 |
| External Data Source | Open-Meteo Air Quality API |
| Deployment Management | AWS CLI |
| Version Control | Git and GitHub |

---

## AWS Services and Open-Source Tools

### AWS Services

| AWS Service | Implementation |
|---|---|
| AWS Lambda | Backend execution, trust-score calculations and recommendations |
| Amazon API Gateway | HTTP API endpoints and frontend-backend communication |
| Amazon DynamoDB | Environmental observations, locations, historical data and trust snapshots |
| AWS Amplify | Public HTTPS frontend deployment |
| AWS CloudFormation | Automated cloud infrastructure provisioning |
| AWS IAM | Execution roles and resource access management |
| Amazon S3 | SAM deployment artifact storage |
| Amazon CloudWatch | Lambda execution logs and troubleshooting |

### AWS Open-Source Tools

**AWS Serverless Application Model (AWS SAM)**

Used to define, build and deploy serverless infrastructure through an Infrastructure-as-Code template.

**AWS SDK for JavaScript v3**

Used for programmatic interaction with Amazon DynamoDB, including reading, writing and querying environmental data.

**AWS CLI**

Used for deployment, infrastructure verification and management of AWS resources.

---

## Project Structure

```text
AirWindow/
├── backend/
│   ├── src/
│   │   ├── database/
│   │   ├── handlers/
│   │   ├── services/
│   │   └── utils/
│   ├── test/
│   ├── local-server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── amplify.yml
│   ├── package.json
│   └── vite.config.js
│
├── infrastructure/
│   └── template.yaml
├── docs/
│   ├── AWS_ARCHITECTURE.md
│   └── DATA_TRUST_METHODOLOGY.md
├── scripts/
├── sample-data/
├── .env.example
├── .gitignore
├── ATTRIBUTION.md
├── DEMO_SCRIPT.md
├── PROJECT_WRITEUP.md
├── TEST_RESULTS.md
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 22 LTS recommended
- npm
- Git
- AWS CLI v2 (for cloud deployment)
- AWS SAM CLI (for cloud deployment)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AirWindow-AWS-Winter-Hacks
```

### 2. Start the Backend

Open the first terminal from the project root.

```powershell
cd backend
npm install
npm run dev
```

The backend will be available at:

```text
http://localhost:3001
```

Health check:

```text
http://localhost:3001/api/health
```

The local backend uses an in-memory database and retrieves air-quality information from Open-Meteo.

### 3. Start the Frontend

Open a separate terminal from the project root.

```powershell
cd frontend
npm ci
```

Create a `.env.local` file:

```env
VITE_API_URL=http://localhost:3001
```

Start the application:

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

When no backend URL is configured, AirWindow supports a clearly labelled demonstration mode using synthetic sample data.

---

## AWS Deployment

### 1. Configure AWS Authentication

Use an authorised AWS CLI profile with the required deployment permissions.

```powershell
aws sts get-caller-identity
```

Never commit AWS credentials or secret access keys.

### 2. Deploy the Serverless Backend

Ensure the SAM template specifies a supported Lambda runtime, such as `nodejs22.x`.

From the project root:

```powershell
sam validate --template-file infrastructure/template.yaml

sam build --template-file infrastructure/template.yaml

sam deploy --guided --region ap-south-1
```

AWS SAM provisions:

- AWS Lambda
- Amazon API Gateway
- Amazon DynamoDB
- IAM execution role
- CloudFormation stack

### 3. Retrieve the API Gateway URL

```powershell
aws cloudformation describe-stacks --stack-name airwindow --region ap-south-1 --query "Stacks[0].Outputs[?OutputKey=='HttpApiUrl'].OutputValue" --output text
```

Verify the deployed backend:

```powershell
$API = "YOUR_API_GATEWAY_URL"

Invoke-RestMethod "$API/api/health"
Invoke-RestMethod "$API/api/dashboard"
```

### 4. Configure the Production Frontend

Inside `frontend/.env.local`:

```env
VITE_API_URL=YOUR_API_GATEWAY_URL
```

Generate the production build:

```powershell
cd frontend
npm ci
npm run build
```

### 5. Deploy to AWS Amplify

For an existing application using the newer AWS Amplify platform, deploy the prebuilt frontend directly:

```powershell
aws amplifygen3 deploy --app airwindow --env production --prebuilt ./dist --region us-east-2 --logs
```

Verify the production deployment:

```powershell
aws amplifygen3 env get --app airwindow --env production --region us-east-2
```

Production URL:

https://airwindow-8rrsbk.amplify.app/

### 6. Configure CORS

From the project root, restrict the API's allowed browser origin to the production frontend domain.

```powershell
sam deploy --region ap-south-1 --parameter-overrides AllowedOrigin=https://airwindow-8rrsbk.amplify.app StaleAfterMinutes=180
```

CORS does not replace authentication or API access controls. Monitor public API usage and AWS costs.

---

## API Documentation

All endpoints use the HTTP GET method and return JSON responses.

| Endpoint | Parameters | Description |
|---|---|---|
| `/api/health` | None | Backend health and database connectivity |
| `/api/locations` | None | Configured outdoor locations |
| `/api/dashboard` | None | Dashboard metrics, observations and alerts |
| `/api/compare` | `sort=aqi` or `sort=trust` | Multi-location comparison |
| `/api/recommendations` | `activity` | Activity-specific recommendations |
| `/api/history` | `location`, `hours` | Historical environmental and trust data |

### Example Requests

```http
GET /api/dashboard
```

```http
GET /api/compare?sort=trust
```

```http
GET /api/recommendations?activity=cricket
```

```http
GET /api/history?location=LOCATION_ID&hours=24
```

### Error Handling

The backend returns structured error responses for invalid requests, unavailable data and unexpected failures.

---

## Testing

### Backend Tests

```powershell
cd backend
npm install
npm test
```

### Frontend Production Build

```powershell
cd frontend
npm ci
npm run build
```

### Test Coverage Areas

- Data Trust Score calculations
- Freshness and geographic relevance scoring
- Missing pollutant handling
- API input validation
- Location comparison
- Activity recommendations
- Historical data retrieval
- Cached-data fallback
- External API failure handling

The frontend production deployment has been completed successfully using AWS Amplify.

See [Test Results](TEST_RESULTS.md) for existing automated test results. The initial automated tests use simulated API responses and an in-memory database; they do not independently establish successful live cloud integration.

---

## Data Integrity and Limitations

AirWindow uses the [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api).

The API provides model-based air-quality estimates derived from Copernicus Atmosphere Monitoring Service (CAMS) data rather than direct physical monitoring station readings.

Important considerations:

- Geographic relevance represents distance to the reported model grid point, not a physical monitoring station.
- Model resolution may not capture local variations within individual grounds.
- Model timestamps should not be interpreted as physical sensor measurement timestamps.
- Demonstration data is synthetic and clearly labelled.
- Cached data is distinguished from newly retrieved information.
- Trust-score classifications are project-defined and are not official environmental standards.
- Activity recommendations are informational and do not constitute medical or safety guarantees.

---

## Real-World Impact

AirWindow aims to promote better-informed environmental decision-making for:

- Athletes and fitness enthusiasts
- Schools and educational institutions
- Sports clubs and coaches
- Outdoor event organisers
- Smart city initiatives
- Environmentally conscious communities

By making environmental data reliability visible, AirWindow encourages users to critically evaluate information rather than depending solely on a single AQI value.

---

## Future Enhancements

- Integration with physical air-quality monitoring stations.
- Multi-source environmental data aggregation.
- User-defined locations and geolocation support.
- Personalised environmental alerts.
- Scheduled data ingestion using Amazon EventBridge.
- Notification delivery using Amazon SNS.
- Calibration of the Data Trust Engine against validated station data.
- Cost optimisation through improved caching and request management.
- Progressive Web App support.

---

## Team

Built by a three-member student team for AWS Winter Hacks 2026.

| Team Member | Assigned Responsibility |
|---|---|
| Naren M K – Team Leader | AWS Cloud Architecture, DevOps and Technical Integration |
| Naveena R - Backend Developer | Backend Development, Environmental Data Processing and Data Trust Engine |
| Santhosh Prabhu R - Frontend Developer | Frontend Development, Data Visualisation and User Experience |

Individual completed contributions are reflected in the repository's genuine commit and pull request history.

---

## Learning Outcomes

Through the implementation of AirWindow, the project explores:

- Serverless cloud architecture
- Infrastructure as Code
- AWS deployment and troubleshooting
- REST API integration
- NoSQL database modelling
- Environmental data processing
- Explainable scoring algorithms
- Cross-region cloud deployment
- Frontend-backend integration

---

## Acknowledgements

- Amazon Web Services
- AWS Builder Center
- AWS Winter Hacks
- Open-Meteo
- Copernicus Atmosphere Monitoring Service
- React and open-source developer communities

### AI Assistance and Attribution

The initial AirWindow prototype was generated with AI assistance, including Claude for code generation and ChatGPT for implementation guidance and deployment troubleshooting.

The project was subsequently configured, integrated and deployed using AWS services.

For detailed information regarding third-party libraries, data sources and AI assistance, refer to [ATTRIBUTION.md](ATTRIBUTION.md).

---

<p align="center">
  <strong>AirWindow 🌿</strong>
</p>

<p align="center">
  Don't just check the air. Check whether the data deserves your trust.
</p>
