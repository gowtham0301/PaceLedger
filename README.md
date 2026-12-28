# PaceLedger

A full-stack fitness tracking application with containerization, CI/CD automation, infrastructure configuration, monitoring and centralized logging.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Node.js, Express |
| Database | MongoDB |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Container Registry | GitHub Container Registry (GHCR) |
| Monitoring | Prometheus, Grafana, Node Exporter, cAdvisor |
| Logging | Grafana Alloy, Loki |
| Infrastructure as Code | Terraform, AWS EC2 |

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend - Nginx]
    F --> B[Express Backend]
    B --> M[(MongoDB)]
    B --> P[Prometheus]
    NE[Node Exporter] --> P
    CA[cAdvisor] --> P
    P --> G[Grafana]
    A[Grafana Alloy] --> L[Loki]
    L --> G
```

## Project Structure

```text
PaceLedger/
├── client/
├── server/
├── monitoring/
├── terraform/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── docker-compose.ec2.yml
├── DEVOPS_ROADMAP.md
├── SYSTEM_ARCHITECTURE.md
├── SYSTEM_DESIGN.md
├── README.md
└── DEPLOYMENT_RUNBOOK.md
```

## Local Setup

### Prerequisites
- Git
- Docker Desktop
- OpenSSL

### First-time setup

Clone the repository:

```bash
git clone https://github.com/gowtham0301/PaceLedger.git
cd PaceLedger
```

Existing contributors can use their current repository checkout without cloning again.

Create a local environment file:

```bash
umask 077
echo "GRAFANA_ADMIN_PASSWORD=$(openssl rand -base64 32 | tr -d '\n')" > .env
```

Start the application:

```bash
docker compose up -d --build
docker compose ps
```

## Application and Monitoring URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend Health | http://localhost:8080/api/health |
| Grafana | http://localhost:3000 |
| Prometheus | http://localhost:9090 |

Grafana credentials:
- Username: `admin`
- Password: `GRAFANA_ADMIN_PASSWORD` stored in `.env`.

## CI/CD Pipeline

GitHub Actions workflow: `.github/workflows/ci.yml`

Pipeline stages:

1. Frontend dependency installation and production build.
2. Backend dependency installation and JavaScript syntax validation.
3. Terraform formatting and validation.
4. Docker Compose configuration validation and image builds.
5. Trivy container vulnerability scans.
6. Render staging deployment using a deploy hook.
7. Publishing backend and frontend images to GHCR.

GHCR images are tagged with `latest` and the corresponding commit SHA.

## Monitoring and Logging

- **Prometheus:** Collects application and infrastructure metrics.
- **Grafana:** Provides dashboards and alerting.
- **Node Exporter:** Exposes host-level metrics.
- **cAdvisor:** Collects container resource metrics.
- **Grafana Alloy:** Discovers Docker containers and collects logs.
- **Loki:** Stores and queries container logs.

## Deployment Status

| Component | Status |
|---|---|
| Local Docker Compose | Implemented and validated |
| Render staging backend | Configured |
| Vercel staging frontend | Configured |
| MongoDB Atlas staging | Configured |
| GitHub Actions CI/CD | Configured |
| GHCR image publishing | Configured |
| Terraform AWS EC2 configuration | Locally validated |

**AWS deployment has not been performed.** Terraform configuration has been validated locally.

Render staging currently deploys from source through its deploy hook. It does not consume the GHCR images.

## Security

- Environment files are excluded from Git.
- Local database and monitoring ports are restricted to localhost.
- Containers run without privileged mode.
- Trivy scans container images.
- Alloy uses Docker socket access for container discovery and log collection. A read-only socket mount does not eliminate Docker API security risks.

## Additional Documentation

- [System Architecture](SYSTEM_ARCHITECTURE.md)
- [System Design](SYSTEM_DESIGN.md)
- [DevOps Roadmap](DEVOPS_ROADMAP.md)
- [Deployment Runbook](DEPLOYMENT_RUNBOOK.md)
