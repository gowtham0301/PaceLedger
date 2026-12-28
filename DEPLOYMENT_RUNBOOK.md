# PaceLedger Deployment Runbook

## 1. Local Environment Setup

Prerequisites:
- Docker Desktop
- Git
- OpenSSL

For a fresh environment, create `.env`:

```bash
umask 077
echo "GRAFANA_ADMIN_PASSWORD=$(openssl rand -base64 32 | tr -d '\n')" > .env
```

Start the stack:

```bash
docker compose up -d --build
docker compose ps
```

Check backend health:

```bash
curl -fsS http://localhost:8080/api/health
```

Expected response includes:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## 2. Service Endpoints

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend health | http://localhost:8080/api/health |
| Grafana | http://localhost:3000 |
| Prometheus | http://localhost:9090 |

Grafana username: `admin`.

Grafana password: `GRAFANA_ADMIN_PASSWORD` from `.env`.

## 3. Prometheus Verification

Check active targets:

```bash
curl -fsS http://localhost:9090/api/v1/targets
```

Expected targets:
- paceledger-backend
- node-exporter
- cadvisor

All should report `up` when healthy.

Example Prometheus queries:

```promql
rate(http_requests_total[5m])
```

```promql
rate(http_request_duration_seconds_sum[5m])
/
rate(http_request_duration_seconds_count[5m])
```

## 4. Logging Verification

Open Grafana Explore and select Loki.

Example LogQL queries:

```logql
{container=~".*backend.*"}
```

```logql
{container=~".*mongo.*"}
```

```logql
{container=~".+"}
```

Grafana Alloy collects Docker container logs and forwards them to Loki.

## 5. CI/CD Pipeline

Workflow:

`.github/workflows/ci.yml`

Pipeline includes:
1. Frontend build.
2. Backend syntax checks.
3. Terraform formatting and validation.
4. Docker Compose validation and builds.
5. Trivy vulnerability scans.
6. Render staging deployment.
7. GHCR image publishing.

Configure deployment credentials and hooks through GitHub repository secrets. Never commit credentials or environment files.

GHCR packages:

- `ghcr.io/gowtham0301/paceledger-backend`
- `ghcr.io/gowtham0301/paceledger-frontend`

Images are published with `latest` and commit SHA tags.

## 6. Terraform Validation

From the repository root:

```bash
cd terraform
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

The AWS EC2 staging configuration has been validated locally. It has not been applied to AWS.

## 7. Troubleshooting

### Container name conflict

```bash
docker rm -f paceledger-cadvisor
docker compose up -d
```

Remove only the conflicting container. Do not remove persistent volumes.

### Inspect service logs

```bash
docker compose logs --tail=100 backend
docker compose logs --tail=100 frontend
docker compose logs --tail=100 prometheus
docker compose logs --tail=100 alloy
docker compose logs --tail=100 loki
```

### Restart services

```bash
docker compose restart
docker compose ps
```

### Rebuild images

```bash
docker compose up -d --build
```

## 8. Rollback

For Render staging, revert the relevant source commit and trigger a staging deployment through the configured workflow.

GHCR images have commit-specific tags. However, the current Render source deployment does not consume these images.

Avoid `docker compose down -v` unless intentionally deleting persistent volumes and their data.

## 9. Security Checklist

- Keep `.env` out of Git.
- Store deployment credentials in GitHub Secrets.
- Restrict local monitoring and database ports to localhost.
- Avoid privileged containers.
- Review Trivy findings.
- Treat Docker socket access as a security-sensitive permission, even with a read-only mount.

## 10. Known Limitations

- AWS EC2 deployment has not been performed.
- Render staging deploys from source rather than GHCR images.
- Backend automated test coverage is limited; current CI includes syntax checks rather than comprehensive automated tests.
- Alloy retains Docker socket access as a security trade-off.
