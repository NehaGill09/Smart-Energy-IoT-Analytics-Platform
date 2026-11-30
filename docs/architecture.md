# Architecture Overview

Target event flow: Python simulator → MQTT broker → NestJS ingestion → MongoDB; Redis for short-lived aggregates; REST/WebSocket → React dashboard.

Current milestone: dashboard and API are fixture-backed; Compose services are scaffolded; standalone MQTT publisher sends synthetic readings. Ingestion, persistence and live dashboard updates remain planned.

MQTT topic format: `energy/telemetry/{deviceId}`. Sample payload includes `deviceId`, `watts`, `voltage`, UTC `timestamp`, and `synthetic: true`.
