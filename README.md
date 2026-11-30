# Smart Energy IoT Analytics Platform

Full-stack smart-building dashboard with synthetic MQTT meter telemetry, NestJS API, MongoDB persistence, Redis caching, and React visualization.

## Stack
- React, TypeScript, Vite, Recharts
- NestJS REST API + MQTT subscriber
- Mosquitto MQTT broker
- MongoDB/Mongoose, Redis
- Docker Compose, Python/Paho telemetry publisher

## Start all services
Requires Docker Desktop or Docker Engine + Compose.
```bash
git clone https://github.com/NehaGill09/Smart-Energy-IoT-Analytics-Platform.git
cd Smart-Energy-IoT-Analytics-Platform
docker compose up --build
```
Dashboard: http://localhost:5173  
Health: http://localhost:3000/api/health  
API: `/api/energy/summary`, `/api/energy/devices`, `/api/energy/readings?limit=60`

## Pipeline
The simulator emits synthetic meter readings on `energy/telemetry/{deviceId}` every three seconds. The API subscribes to `energy/telemetry/+`, validates basic fields, stores each packet in MongoDB, and invalidates the cached summary in Redis. Dashboard polls the API every five seconds. Redis summary cache TTL is five seconds.

## Architecture
```mermaid
flowchart LR
 SIM[Python publisher] --> MQTT[Mosquitto]
 MQTT --> API[NestJS]
 API --> DB[(MongoDB)]
 API --> CACHE[(Redis)]
 API --> UI[React dashboard]
```

## Important status disclosure
All energy readings are simulated and non-real. This repository has been wired for end-to-end local operation, but Docker startup, dependency installation, builds, and tests have **not yet been run in this chat environment**. Preview artwork is illustrative, not a screenshot captured from the running app.
