# cURL Examples — Mentorship Backend API

Base URL: `http://localhost:3000` (change if your server runs elsewhere).

Use `YOUR_JWT_TOKEN` after login/signup for protected routes. Replace `LESSON_ID`, `STUDENT_ID`, etc. with real IDs from responses.

---

## Health

```bash
curl -s http://localhost:3000/health
```

---

## Auth

### Signup (parent)

```bash
curl -s -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"parent@example.com","password":"secret123","name":"Jane Parent","role":"parent"}'
```

### Signup (mentor)

```bash
curl -s -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"mentor@example.com","password":"secret123","name":"John Mentor","role":"mentor"}'
```

### Login

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"parent@example.com","password":"secret123"}'
```

### Get current user (requires token)

```bash
curl -s http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Students (parent only)

### Create student

```bash
curl -s -X POST http://localhost:3000/students \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"name":"Alice","email":"alice@example.com"}'
```

### List my students

```bash
curl -s http://localhost:3000/students \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Lessons (mentor only)

### Create lesson

```bash
curl -s -X POST http://localhost:3000/lessons \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Math 101","description":"Introduction to algebra"}'
```

### List sessions for a lesson

```bash
curl -s http://localhost:3000/lessons/LESSON_ID/sessions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Sessions (mentor only)

### Create session

```bash
curl -s -X POST http://localhost:3000/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"lessonId":"LESSON_ID","date":"2025-03-15T14:00:00.000Z","topic":"Linear equations","summary":"Covered basics"}'
```

---

## Bookings (parent only)

### Create booking

```bash
curl -s -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"studentId":"STUDENT_ID","lessonId":"LESSON_ID"}'
```

---

## LLM Summarize (no auth; rate-limited 10/min)

```bash
curl -s -X POST http://localhost:3000/llm/summarize \
  -H "Content-Type: application/json" \
  -d '{"text":"Your long text here. Must be at least 50 characters to be accepted by the API. The service will return a bullet-point summary."}'
```

---

## Quick flow (copy-paste order)

1. Signup or login → save `token` from JSON.
2. **Parent:** Create student → save `_id`. Create booking with that `studentId` and a `lessonId` from a mentor’s lesson.
3. **Mentor:** Create lesson → save `_id`. Create session with that `lessonId`. Optionally list sessions: `GET /lessons/:id/sessions`.
4. Use `Authorization: Bearer <token>` for all protected routes.
