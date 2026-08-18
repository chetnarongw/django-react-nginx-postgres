# Django + React + PostgreSQL + Nginx Docker Environment

A production-oriented reference environment containing:

- **Nginx** — public reverse proxy and single entry point
- **React.js** — frontend SPA
- **Django 4.2** + Gunicorn — backend REST/API layer
- **PostgreSQL 15.2** — persistent relational database
- Docker Compose — container orchestration on a private bridge network

## Architecture

![System Architecture](docs/system-architecture.png)

### Request flow

1. A browser connects to Nginx on TCP/80.
2. Nginx routes `/api/*` and `/admin/*` to Django/Gunicorn on port 8000.
3. Nginx routes all other requests to the React frontend on port 3000.
4. Django connects to PostgreSQL using the internal Docker DNS name `db` on TCP/5432.
5. PostgreSQL data is stored in the named Docker volume `postgres_data`.
6. In a production deployment, Django can additionally call external APIs, email providers, object storage, authentication providers, or other services without exposing those services directly to the browser.

## Project structure

```text
.
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── manage.py
│   ├── config/
│   └── api/
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── index.html
│   └── src/
├── nginx/
│   └── nginx.conf
└── docs/
    └── system-architecture.png
```

## Prerequisites

Install:

- Docker Desktop (or Docker Engine + Docker Compose plugin)
- Git

Verify:

```bash
docker --version
docker compose version
```

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

For a real deployment, change at least:

- `POSTGRES_PASSWORD`
- `DJANGO_SECRET_KEY`
- `DJANGO_ALLOWED_HOSTS`
- `CSRF_TRUSTED_ORIGINS`

Do not commit `.env` to the repository.

## Build and run

Build all images:

```bash
docker compose build
```

Start the environment:

```bash
docker compose up -d
```

Check container status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Open:

- Frontend: http://localhost/
- Django health API: http://localhost/api/health/
- Django admin: http://localhost/admin/

The health endpoint should return:

```json
{"status":"ok","service":"django","database":"postgresql"}
```

## Database migrations

Run migrations:

```bash
docker compose exec backend python manage.py migrate
```

Create an administrator:

```bash
docker compose exec backend python manage.py createsuperuser
```

## Stop and remove the environment

Stop containers:

```bash
docker compose down
```

Stop containers and remove the PostgreSQL volume:

```bash
docker compose down -v
```

**Warning:** `docker compose down -v` deletes the PostgreSQL data stored in the named volume.

## Useful troubleshooting

### Nginx cannot reach Django

Check:

```bash
docker compose logs backend
docker compose logs nginx
```

Verify that the backend is listening on port 8000 inside the Docker network:

```bash
docker compose exec backend python -c "import socket; print(socket.gethostbyname('db'))"
```

### PostgreSQL is not ready

Check:

```bash
docker compose logs db
docker compose ps
```

The Compose healthcheck uses `pg_isready` and Django waits for the database service to become healthy.

### Rebuild after source changes

```bash
docker compose build --no-cache
docker compose up -d
```

## Docker and Nginx best practices used

- Containers communicate through a dedicated private Docker bridge network.
- PostgreSQL is **not published to the host**, reducing external attack surface.
- Nginx is the only published application port.
- PostgreSQL data uses a named persistent volume.
- Django runs with Gunicorn instead of the Django development server.
- Django's container runs as a non-root user.
- Dependencies are pinned to explicit versions.
- Docker healthcheck is used for PostgreSQL readiness.
- Nginx forwards standard proxy headers.
- Configuration secrets are supplied through environment variables.
- `.env` is excluded from Git.

## Production hardening recommendations

Before using this reference stack in production:

1. Put TLS/HTTPS certificates on Nginx and redirect HTTP to HTTPS.
2. Store secrets in a secret manager rather than a committed `.env`.
3. Restrict `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` to real domains.
4. Add database backup and restore procedures.
5. Add centralized logging and monitoring.
6. Add resource limits and restart policies appropriate for the platform.
7. Run vulnerability scanning against the container images.
8. Consider a managed PostgreSQL service for high-availability production workloads.
9. Use a CDN/object storage strategy for React static assets if traffic is large.
10. Add CI/CD to automatically test, build, scan, and deploy images.

## Submission checklist

- [x] `docker-compose.yml`
- [x] Django `Dockerfile`
- [x] `nginx/nginx.conf`
- [x] System architecture diagram
- [x] `README.md`
- [x] React frontend example
- [x] Django + PostgreSQL health check
