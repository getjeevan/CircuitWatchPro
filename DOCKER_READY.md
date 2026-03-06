# NetTrace - Docker Deployment Guide

## Prerequisites
- RHEL 8 or 9
- Docker & Docker Compose installed
- PostgreSQL database (external or containerized)

## Quick Start

### 1. Clone/Copy the project to your server

### 2. Create Environment File
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
MERAKI_API_KEY=your_meraki_api_key
SESSION_SECRET=your_random_session_secret
```

### 3. Build and Run
```bash
docker-compose build --no-cache
docker-compose up -d
```

### 4. Access the Application
Open your browser to: `http://your-server-ip:1225`

## Health Check
The application includes a health endpoint for Docker monitoring:
```bash
curl http://localhost:1225/api/health
```

## Container Management

**View logs:**
```bash
docker-compose logs -f
```

**Restart:**
```bash
docker-compose restart
```

**Stop:**
```bash
docker-compose down
```

**Rebuild after updates:**
```bash
docker-compose build --no-cache && docker-compose up -d
```

## Data Persistence
Application data is stored in the `nettrace-data` Docker volume mounted at `/app/data`.

## Troubleshooting

**Container keeps restarting:**
```bash
docker-compose logs nettrace
```

**Check container status:**
```bash
docker ps -a
```

**Health check status:**
```bash
docker inspect circuitwatchpro --format='{{.State.Health.Status}}'
```
