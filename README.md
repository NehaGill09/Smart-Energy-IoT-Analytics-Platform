# Smart Energy IoT Analytics Platform

A full-stack smart-building energy monitoring demo with simulated meters, MQTT telemetry, a NestJS API, a React + TypeScript dashboard, MongoDB persistence, Redis caching, and Docker Compose.

> **Project status:** initial scaffold and dashboard/API foundations. Data is synthetic. Services have not yet been launched or integration-tested in this environment.

## Architecture
- **Web:** React, TypeScript, Vite, Recharts
- **API:** NestJS, REST, WebSockets
- **Telemetry:** MQTT (Mosquitto) + Python simulator
- **Data:** MongoDB, Redis
- **Local environment:** Docker Compose

## Quick start
1. Install Docker Desktop.
2. Clone this repository.
3. From its root, run `docker compose up --build`.
4. Open the frontend at http://localhost:5173 and API at http://localhost:3000.

The dashboard currently includes demo readings and an API connection status view. MQTT simulator and database wiring are scaffolded for the next build stage.

## Folder map
```
frontend/      React dashboard
backend/       NestJS API
simulator/     synthetic MQTT sensor publisher
mqtt/          Mosquitto configuration
docs/          architecture notes
```

## Safety / data note
This project uses synthetic energy telemetry only. It is not connected to real meters, buildings, or utility accounts. UI previews in `screenshots/` are illustrative mockups, not captures of a running app.
