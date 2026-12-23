
# PaceLedger — System Architecture

## 1. Project Overview

PaceLedger is a fitness and wellness tracking application.

It provides modules for tracking daily activity, workouts, nutrition, sleep, weight, analytics, calendar activity and reports.

The application follows a modular monolithic architecture. The frontend and backend are separate applications.

## 2. Current Production Architecture

```text
USER / BROWSER
      |
    HTTPS
      |
VERCEL FRONTEND
  React + Vite
      |
   REST API
      |
RENDER BACKEND
 Node + Express
      |
   Mongoose
      |
MONGODB ATLAS
```

### Components

- Frontend: React and Vite, deployed on Vercel.
- Backend: Node.js and Express, deployed on Render.
- Database: MongoDB Atlas.
- ODM: Mongoose.
- Communication: REST API over HTTPS.

## 3. Target DevOps Architecture

```text
                  USER
                    |
                  HTTPS
                    |
              AWS EC2 INSTANCE
                    |
                  NGINX
              Reverse Proxy
                    |
             Docker Network
               /       \
              /         \
      FRONTEND          BACKEND
      React + Nginx     Node + Express
      Container         Container
                            |
                         Mongoose
                            |
                     MongoDB Database
                            |
                    Monitoring Endpoint
                            |
                       Prometheus
                            |
                         Grafana
```

The target environment will initially use Docker Compose to run the application containers.

The existing Vercel and Render deployments will remain untouched.

## 4. Application Modules

| Module | Responsibility |
|---|---|
| Dashboard | Overview of fitness activity |
| Activity | Daily steps, distance and calories |
| Workouts | Workout tracking |
| Nutrition | Food entries and nutrition summaries |
| Nutrition Goals | Daily calorie and macro targets |
| Sleep | Sleep duration and quality |
| Weight | Weight records and goals |
| Analytics | Fitness trends and charts |
| Calendar | Activity history by date |
| Import Data | Import fitness records |
| Reports | Generate fitness reports |

## 5. Backend API Structure

| Endpoint | Responsibility |
|---|---|
| /api/health | Backend and database health |
| /api/fitness | Daily fitness records |
| /api/workouts | Workout records |
| /api/nutrition | Nutrition entries and summaries |
| /api/nutrition/foods | Food search |
| /api/nutrition/goals | Nutrition goals |
| /api/sleep | Sleep records |
| /api/weight | Weight records and goals |

## 6. Database Design

PaceLedger uses MongoDB with Mongoose models.

Main collections:

- FitnessRecord
- Workout
- NutritionEntry
- NutritionGoal
- SleepRecord
- WeightRecord
- WeightGoal

MongoDB Atlas is currently used in production.

For local development, a MongoDB container will be introduced through Docker Compose.

## 7. DevOps Components

| Technology | Purpose |
|---|---|
| Docker | Containerization |
| Docker Compose | Local multi-container orchestration |
| Nginx | Reverse proxy and frontend web server |
| GitHub Actions | CI/CD automation |
| Trivy | Container vulnerability scanning |
| GHCR | Container image registry |
| AWS EC2 | Self-hosted deployment |
| Terraform | Infrastructure as Code |
| Prometheus | Metrics collection |
| Grafana | Monitoring dashboards |
| Bash | Database backup and restore |

## 8. Deployment Workflow

```text
Developer
    |
    v
Git Push
    |
    v
GitHub Repository
    |
    v
GitHub Actions
    |
    +---- Install Dependencies
    |
    +---- Run Tests and Lint
    |
    +---- Build Docker Images
    |
    +---- Trivy Security Scan
    |
    +---- Push Images to GHCR
    |
    v
AWS EC2 Deployment
    |
    v
Docker Containers
    |
    v
Live Application
```

## 9. Security Considerations

- Store secrets in environment variables.
- Never commit `.env` files.
- Use non-root users inside containers where possible.
- Expose only required network ports.
- Scan container images for vulnerabilities.
- Protect MongoDB credentials and network access.
- Add authentication and user-level data isolation before treating the application as a multi-user production service.

## 10. Future Enhancements

- Kubernetes deployment using kind or k3s.
- Helm charts and Argo CD.
- Automated database backup and restore.
- Advanced monitoring and alerting.
- AI-powered fitness insights as a future independent service.

## 11. Architecture Goal

The goal is to evolve PaceLedger from a frontend and backend hosted on managed platforms into a containerized, monitored and automated deployment that demonstrates practical DevOps engineering.

The original Vercel and Render deployments will remain available as the existing production environment while the new infrastructure is developed independently.

