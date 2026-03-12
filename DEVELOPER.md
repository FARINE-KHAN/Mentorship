# Mentorship Backend — Developer Documentation

This document describes the mentorship platform backend for developers: setup, architecture, API, and conventions.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Getting Started](#getting-started)
5. [Configuration](#configuration)
6. [API Reference](#api-reference)
7. [Authentication & Authorization](#authentication--authorization)
8. [Data Models](#data-models)
9. [Architecture](#architecture)
10. [Scripts & Conventions](#scripts--conventions)
11. [cURL Examples](#curl-examples)

---

## Overview

The backend serves a mentorship platform with three actor types:

- **Parents** — manage students (children) and create bookings for lessons.
- **Mentors** — create lessons and sessions.
- **Students** — linked to a parent; can be booked into lessons.

Features include: user auth (signup/login), student CRUD (parent-only), lesson/session management (mentor-only), bookings (parent-only), and an LLM-based text summarization endpoint (rate-limited).

---

## Tech Stack

| Layer        | Technology |
|-------------|------------|
| Runtime     | Node.js    |
| Framework   | Express 5  |
| Database    | MongoDB (Mongoose) |
| Auth        | JWT, bcrypt |
| Validation  | Zod (where used)   |
| Dev server  | nodemon    |

---

## Project Structure

```
mentorship-backend/
├── src/
│   ├── index.js              # App entry, route mounting, DB connect
│   ├── config/
│   │   └── index.js          # Env-based config (port, JWT, Mongo, LLM)
│   ├── database/
│   │   └── connection.js     # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js           # JWT auth + requireRole('parent'|'mentor')
│   │   └── errorHandler.js   # Global error → JSON response
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Lesson.js
│   │   ├── Session.js
│   │   └── Booking.js
│   ├── repositories/         # Data access (User, Student, Lesson, Session, Booking)
│   ├── services/             # Business logic (Auth, Student, Lesson, Session, Booking, LLM)
│   ├── controllers/          # HTTP handlers
│   └── routes/               # Express routers
│       ├── authRoutes.js
│       ├── studentRoutes.js
│       ├── lessonRoutes.js
│       ├── sessionRoutes.js
│       ├── bookingRoutes.js
│       └── llmRoutes.js
├── package.json
└── .env                      # Not committed; see Configuration
```

---

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- MongoDB (local or remote URI)
- Optional: API key for LLM (OpenAI / Anthropic / Gemini) for `/llm/summarize`

### Install and run

```bash
cd mentorship-backend
npm install
cp .env.example .env   # if present; otherwise create .env with required vars
npm run dev            # development with nodemon
# or
npm start              # production: node src/index.js
```

Server listens on `PORT` (default `3000`). Health check: `GET /health` → `{ "ok": true }`.

---

## Configuration

All configuration is read from environment variables via `src/config/index.js`. Defaults are for local development.

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | HTTP port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/mentorship` |
| `JWT_SECRET` | Secret for signing JWTs | `change-me-in-production` |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `GROK_API_KEY` | xAI Grok API key (LLM summarization) | — |
| `LLM_MAX_TEXT_LENGTH` | Max characters for summarize input | `10000` |

**Security:** Set `JWT_SECRET` and `MONGODB_URI` explicitly in production; do not rely on defaults.

---

## API Reference

Base URL: `http://localhost:3000` (or your `PORT`).  
JSON request/response; for protected routes send `Authorization: Bearer <token>`.

### Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check. Returns `{ "ok": true }`. |

### Auth (`/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/signup` | No | Register. Body: `{ email, password, name, role }` where `role` is `parent` or `mentor`. Returns `{ user, token }`. |
| POST | `/auth/login` | No | Login. Body: `{ email, password }`. Returns `{ user, token }`. |
| GET | `/auth/me` | Yes | Current user. Returns user object (no password). |

### Students (`/students`)

All routes require **parent** role.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/students` | Create student. Body: `{ name, email? }`. `parentId` set from token. |
| GET | `/students` | List students for the current parent. |

### Lessons (`/lessons`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/lessons` | Mentor | Create lesson. Body: `{ title, description? }`. `mentorId` from token. |
| GET | `/lessons/:id/sessions` | Yes | List sessions for lesson `:id`. Mentor sees own lessons; access control in service. |

### Sessions (`/sessions`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/sessions` | Mentor | Create session. Body: `{ lessonId, date, topic, summary? }`. |

### Bookings (`/bookings`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/bookings` | Parent | Create booking. Body: `{ studentId, lessonId }`. Unique per (student, lesson). |

### LLM (`/llm`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/llm/summarize` | No | Summarize text. Body: `{ text }`. Rate limit: 10 requests/minute. Min length 50 chars; max from `LLM_MAX_TEXT_LENGTH`. Returns `{ summary, model }`. |

### Error responses

- `400` — Validation / bad request (e.g. missing body, invalid role).
- `401` — Missing or invalid `Authorization` header or token.
- `403` — Valid token but role not allowed (e.g. parent calling mentor-only route).
- `404` — Resource not found.
- `409` — Conflict (e.g. email already registered, duplicate booking).
- `413` — Payload too large (e.g. text over `LLM_MAX_TEXT_LENGTH`).
- `429` — Too many requests (LLM rate limit).
- `500` / `502` / `503` — Server or upstream (e.g. LLM) error.

Body shape: `{ "error": "<message>" }`.

---

## Authentication & Authorization

- **Signup / Login** return a JWT. Client should send it in the `Authorization` header:
  - `Authorization: Bearer <token>`
- **Middleware** (`src/middleware/auth.js`):
  - `auth` — Verifies JWT and sets `req.user = { userId, role }`.
  - `requireRole(...roles)` — Ensures `req.user.role` is one of `parent` or `mentor`.
- **Role usage:**
  - **Parent:** `/students` (create, list), `/bookings` (create).
  - **Mentor:** `/lessons` (create), `/lessons/:id/sessions` (list), `/sessions` (create).
  - `/auth/me` is authenticated only (any role).

---

## Data Models

- **User** — `email`, `password` (hashed), `name`, `role` (`parent` | `mentor`). Timestamps.
- **Student** — `name`, `parentId` (ref User), `email` (optional). Timestamps.
- **Lesson** — `title`, `description` (optional), `mentorId` (ref User). Timestamps.
- **Session** — `lessonId` (ref Lesson), `date`, `topic`, `summary` (optional). Timestamps.
- **Booking** — `studentId` (ref Student), `lessonId` (ref Lesson). Unique on `(studentId, lessonId)`. Timestamps.

All IDs are MongoDB `ObjectId`; refs are used for population where needed in services/repositories.

---

## Architecture

- **Routes** — Mounted in `src/index.js`; delegate to controllers; apply `auth` and `requireRole` where needed.
- **Controllers** — Parse request, call services, send response; pass errors to `next(err)`.
- **Services** — Business rules, validation, call repositories; throw errors with `statusCode` when appropriate.
- **Repositories** — Mongoose operations (CRUD); used by services only.
- **Middleware** — `errorHandler` formats all errors as JSON; `auth` + `requireRole` enforce access.
- **Config** — Single `config` object from `src/config/index.js` (env-based).

---

## cURL Examples

See **[CURL_EXAMPLES.md](./CURL_EXAMPLES.md)** for copy-paste cURL commands for all endpoints (health, auth, students, lessons, sessions, bookings, LLM summarize). Use `YOUR_JWT_TOKEN` and replace placeholder IDs with values from your signup/login and create responses.

---

## Scripts & Conventions

- `npm start` — Run production server (`node src/index.js`).
- `npm run dev` — Run with nodemon for development.
- `npm test` — Placeholder (no tests yet).

**Conventions:**

- Use `next(err)` in route handlers so the global error handler can set status and body.
- Set `err.statusCode` (e.g. 400, 401, 404, 409) in services for client errors.
- Keep secrets and environment-specific values in `.env`; do not commit `.env`.
- New routes: add router in `src/routes/`, mount in `src/index.js`, and document in this file.

---

*Last updated for the codebase as of the current project state.*
