# Mentorship Platform Backend

Backend for a mentorship platform where **parents**, **students**, and **mentors** interact. Built with Node.js, Express, and MongoDB using a class-based Repository → Service → Controller structure.

## Tech Stack

- **Runtime:** Node.js  
- **Framework:** Express  
- **Database:** MongoDB (Mongoose)  
- **Auth:** JWT + bcrypt  

## Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- (For LLM) An API key from OpenAI, Anthropic, or Google Gemini

## Setup

1. **Clone and install**
   ```bash
   cd mentorship-backend
   npm install
   ```

2. **Environment variables**  
   Create a `.env` file in the project root:

   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/mentorship
   JWT_SECRET=your-secret-key-change-in-production
   JWT_EXPIRES_IN=7d
   ```

3. **Run**
   ```bash
   npm run dev
   ```
   Server runs at `http://localhost:3000`.

   Production:
   ```bash
   npm start
   ```

---

## API Documentation

Base URL: `http://localhost:3000`

### 1. Authentication

Only **parents** and **mentors** can sign up. Students are created by parents (no signup).

| Method | Endpoint       | Description           | Auth |
|--------|----------------|-----------------------|------|
| POST   | `/auth/signup` | Register parent/mentor| No   |
| POST   | `/auth/login`  | Login                 | No   |
| GET    | `/me`          | Current user          | Yes (Bearer) |

**POST /auth/signup**
```json
{
  "email": "parent@example.com",
  "password": "securePass123",
  "name": "Jane Parent",
  "role": "parent"
}
```
`role` must be `"parent"` or `"mentor"`.

**POST /auth/login**
```json
{
  "email": "parent@example.com",
  "password": "securePass123"
}
```

**Response (signup/login):** `{ "user": {...}, "token": "..." }`

**GET /me** — Header: `Authorization: Bearer <token>`

---

### 2. Students (Parent only)

| Method | Endpoint     | Description      | Auth   |
|--------|--------------|------------------|--------|
| POST   | `/students`  | Create student   | Parent |
| GET    | `/students`  | List my students | Parent |

**POST /students**
```json
{
  "name": "Alex Student",
  "email": "alex@example.com"
}
```
Each student is linked to the authenticated parent.

---

### 3. Lessons (Mentor)

| Method | Endpoint   | Description   | Auth   |
|--------|------------|---------------|--------|
| POST   | `/lessons` | Create lesson | Mentor |

**POST /lessons**
```json
{
  "title": "Math Basics",
  "description": "Introduction to algebra"
}
```
`mentorId` is set from the authenticated user.

---

### 4. Bookings (Parent)

Parents assign a student to a lesson.

| Method | Endpoint     | Description   | Auth   |
|--------|--------------|---------------|--------|
| POST   | `/bookings`  | Create booking| Parent |

**POST /bookings**
```json
{
  "studentId": "<student _id>",
  "lessonId": "<lesson _id>"
}
```
Student must belong to the authenticated parent.

---

### 5. Sessions (Mentor)

Sessions belong to a lesson.

| Method | Endpoint                 | Description              | Auth   |
|--------|--------------------------|--------------------------|--------|
| POST   | `/sessions`              | Create session           | Mentor |
| GET    | `/lessons/:id/sessions`  | List sessions for lesson| Auth   |

**POST /sessions**
```json
{
  "lessonId": "<lesson _id>",
  "date": "2025-03-15T10:00:00.000Z",
  "topic": "Linear equations",
  "summary": "Covered basics."
}
```

---

### 6. LLM Summarization

**Note:** This feature does **not** store anything in the database. The summary is returned only in the API response; nothing is saved to MongoDB.

| Method | Endpoint          | Description    | Auth  |
|--------|-------------------|----------------|-------|
| POST   | `/llm/summarize`  | Summarize text | No (rate limited) |

---

## LLM Summarize Feature

### Behaviour

- Calls an external LLM API and returns a concise summary (3–6 bullet points or short paragraph, ~120 words max).
- **No database storage:** the summary is returned only in the response; nothing is persisted.

### Environment variables (LLM)

Set **one** of these (do not hardcode keys):

```env
# OpenAI (default)
OPENAI_API_KEY=sk-...
LLM_PROVIDER=openai

# Or Anthropic
ANTHROPIC_API_KEY=sk-ant-...
LLM_PROVIDER=anthropic

# Or Google Gemini
GEMINI_API_KEY=...
LLM_PROVIDER=gemini
```

Optional: `LLM_MAX_TEXT_LENGTH` (default 10000), `LLM_MIN_TEXT_LENGTH` (50).

### Validation & errors

- **400** — `text` missing, empty, or too short (< 50 chars).
- **413** — `text` too large (e.g. > 10,000 chars).
- **502 / 500** — LLM API error.

### Rate limiting

- `POST /llm/summarize` is rate limited (e.g. 10 requests per minute per IP).

### Example: test the endpoint

```bash
curl -X POST http://localhost:3000/llm/summarize \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"Your long text here. It must be at least 50 characters long to pass validation.\"}"
```

**Response**
```json
{
  "summary": "• Point one.\\n• Point two.\\n• Point three.",
  "model": "gpt-4o-mini"
}
```

---

## Project structure

```
src/
├── config/           # Env and app config
├── core/             # BaseRepository (class-based)
├── database/         # MongoDB connection
├── models/           # Mongoose models (User, Student, Lesson, Session, Booking)
├── repositories/     # Class-based repositories per entity
├── services/         # Business logic (Auth, Student, Lesson, Session, Booking, LLM)
├── controllers/      # HTTP handlers
├── middleware/       # Auth, error handling
├── routes/           # Express routers
└── index.js          # App entry
```

---

## License

ISC
