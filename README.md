# Event-Driven Demo – Resilient Booking Pipeline

This repository is a small event-driven demo that shows how I think about
resilience, decoupling and failure handling in real-world systems.

It implements a very small booking pipeline:

1. A client sends a booking request to an API.
2. The API publishes an event to a message broker.
3. A worker consumes the event and processes the booking.
4. Failed events are sent to a dead-letter stream for inspection.

## High-Level Architecture

- `services/api` – HTTP API that receives booking requests and publishes events
- `services/worker` – background worker that consumes and processes events
- `services/dashboard` – minimal dashboard or log endpoint
- `infra/` – message broker configuration (e.g. NATS or Redis)

The focus is not on the UI, but on the flow and the failure modes.

## Tech Stack

- Node.js + TypeScript
- NATS (or Redis Streams) as the message broker
- Docker Compose for local orchestration

## Flow

- `POST /bookings` on the API:
  - validates input,
  - publishes `booking.requested` event.
- Worker subscribes to `booking.requested`:
  - tries to process the booking,
  - on success: publishes `booking.confirmed`,
  - on failure: publishes to a dead-letter subject.
- Dashboard subscribes to `booking.*` and exposes a simple HTTP endpoint
  that streams recent events.

## Local Development

### Prerequisites

- Docker + Docker Compose
- Node.js (>= 20.x) if you want to run services locally without Docker

### Start via Docker Compose

```bash
docker-compose up --build

