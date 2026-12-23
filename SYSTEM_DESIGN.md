
# PaceLedger — System Design

## 1. Introduction

PaceLedger is a fitness and wellness tracking application designed to manage daily fitness information.

The system uses a React frontend, Node.js and Express backend, and MongoDB database.

The application follows a modular monolithic backend architecture. Each feature has its own API routes and database models.

## 2. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React | User interface |
| Frontend tooling | Vite | Development and build |
| Styling | Bootstrap and CSS | UI styling |
| Charts | Recharts | Data visualization |
| Backend | Node.js | Runtime environment |
| API framework | Express.js | REST API |
| Database | MongoDB | Data persistence |
| ODM | Mongoose | Database models |
| Deployment | Vercel and Render | Current hosting |

## 3. High-Level Component Design

```text
+-----------------------------+
|         USER                |
+-----------------------------+
              |
              v
+-----------------------------+
|       REACT FRONTEND        |
|                             |
| Dashboard                   |
| Activity                    |
| Workouts                    |
| Nutrition                   |
| Sleep                       |
| Weight                      |
| Analytics                   |
| Calendar                    |
| Reports                     |
+-----------------------------+
              |
              | HTTP REST API
              v
+-----------------------------+
|       EXPRESS BACKEND       |
|                             |
| Fitness Routes              |
| Workout Routes              |
| Nutrition Routes            |
| Sleep Routes                |
| Weight Routes               |
+-----------------------------+
              |
              v
+-----------------------------+
|       MONGOOSE MODELS       |
|                             |
| FitnessRecord               |
| Workout                     |
| NutritionEntry              |
| NutritionGoal               |
| SleepRecord                 |
| WeightRecord                |
| WeightGoal                  |
+-----------------------------+
              |
              v
+-----------------------------+
|          MONGODB            |
+-----------------------------+
```

## 4. Frontend Design

The frontend is developed using React and Vite.

### Responsibilities

- Display fitness information.
- Collect user input.
- Send HTTP requests to backend APIs.
- Display API responses.
- Render charts and analytics.
- Generate fitness reports.

### Main frontend modules

| Module | Responsibility |
|---|---|
| Dashboard | Overall fitness summary |
| Activity | Steps, distance and calories |
| Workouts | Workout management |
| Nutrition | Food and meal tracking |
| Nutrition Goals | Nutrition targets |
| Sleep | Sleep tracking |
| Weight | Weight tracking and goals |
| Analytics | Progress visualization |
| Calendar | Date-based activity |
| Import Data | Data import |
| Reports | Report generation |

The frontend uses the `VITE_API_URL` environment variable to configure the backend API base URL.

## 5. Backend Design

The backend is developed using Node.js and Express.js.

### Responsibilities

- Handle HTTP requests.
- Validate incoming data.
- Execute application logic.
- Communicate with MongoDB through Mongoose.
- Return JSON responses.
- Handle API errors.

### API route structure

| Route | Responsibility |
|---|---|
| /api/health | Health status |
| /api/fitness | Fitness records |
| /api/workouts | Workout records |
| /api/nutrition | Nutrition records and summaries |
| /api/nutrition/foods | Food search |
| /api/nutrition/goals | Nutrition goals |
| /api/sleep | Sleep records |
| /api/weight | Weight records and goals |

## 6. Database Design

MongoDB is used as the primary database.

Mongoose provides schemas and models for interacting with collections.

### Main collections

#### FitnessRecord
Stores daily fitness information:
- Date
- Steps
- Distance
- Calories
- Total calories
- Flights climbed
- Exercise minutes
- Source
- Screenshots

#### Workout
Stores workout information:
- Type
- Date
- Duration
- Calories
- Notes

#### NutritionEntry
Stores food and meal information:
- Date
- Meal category
- Food ID and name
- Quantity
- Portion amount and unit
- Calories
- Protein
- Carbohydrates
- Fat
- Fiber
- Data quality
- Source

#### NutritionGoal
Stores nutrition profile and targets:
- Weight
- Height
- Age
- Sex
- Activity level
- Goal
- Calories
- Protein
- Carbohydrates
- Fat
- Fiber
- Target source

#### SleepRecord
Stores sleep information:
- Date
- Bedtime
- Wake time
- Sleep quality
- Notes

#### WeightRecord
Stores weight history:
- Date
- Weight
- Notes

#### WeightGoal
Stores weight goal information:
- Starting weight
- Goal weight
- Height
- Target date

## 7. Request and Response Lifecycle

Example: Adding a workout.

```text
USER
 |
 | Enters workout details
 v
REACT FRONTEND
 |
 | POST /api/workouts
 v
EXPRESS ROUTE
 |
 | Validates request
 v
MONGOOSE MODEL
 |
 | Saves workout
 v
MONGODB
 |
 | Returns saved record
 v
EXPRESS RESPONSE
 |
 | JSON response
 v
REACT FRONTEND
 |
 | Updates UI
 v
USER
```

The same request-response pattern is used by the other application modules.

## 8. Environment Configuration

The application uses environment variables to configure deployment-specific values.

### Frontend

`VITE_API_URL`

Defines the backend API base URL.

### Backend

`PORT`

Defines the backend server port.

`MONGODB_URI`

Defines the MongoDB connection string.

`CLIENT_URL`

Defines the allowed frontend origin for CORS.

Sensitive values must not be hardcoded or committed to Git.

## 9. Error Handling and Reliability

The backend should provide:

- Consistent HTTP status codes.
- JSON error responses.
- Database connection error handling.
- Request validation.
- Health checks.
- Structured application logging.
- Graceful shutdown.

The current health endpoint reports application and database connection status. Its HTTP status behavior should be improved so an unavailable database is reflected as an unhealthy response.

## 10. Security Design

Current production-readiness improvements:

- Keep environment variables outside source control.
- Restrict CORS to trusted frontend origins.
- Validate API request data.
- Avoid exposing database credentials.
- Run containers with non-root users.
- Use HTTPS in deployment.
- Restrict database network access.

The current application does not yet implement authentication or user-level data isolation. These must be added before supporting multiple independent users securely.

## 11. Scalability and Future Design

The initial deployment will use a modular monolithic backend.

Future improvements may include:

- Redis caching.
- Background jobs.
- API rate limiting.
- Authentication and authorization.
- Centralized logging.
- Prometheus metrics.
- Grafana monitoring.
- Kubernetes orchestration.
- AI-based fitness insights.

These improvements will be introduced incrementally without unnecessarily splitting the application into microservices.

## 12. Design Summary

PaceLedger separates presentation, application logic and data persistence.

React handles the user interface, Express handles business logic and API requests, and MongoDB stores application data.

The DevOps implementation will improve deployment automation, reliability, monitoring, security and infrastructure management while preserving the existing application functionality.
