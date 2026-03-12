## LLM Summarization — How It Works

This backend exposes a small LLM-powered summarization feature at `POST /llm/summarize`.  
It uses a **single LLM provider: xAI Grok (model `grok-4-0709`)**.  
This document explains how the request flows through the code, how configuration works, and how to customize behavior.

---

## High-level flow

- **1. Client calls the API**  
  - Endpoint: `POST /llm/summarize`  
  - Body: JSON `{ "text": "..." }` (plain text to summarize)  
  - No authentication is required, but the route is **rate-limited**.

- **2. Express route & rate limiting** (`src/routes/llmRoutes.js`)  
  - Mounts a router with:
    - `express-rate-limit` configured to allow **10 requests per minute** per IP.
    - The limiter is applied to `POST /summarize`.
  - When the request passes the limiter, it is forwarded to `LLMController.summarize`.

- **3. Controller validation & bounds checking** (`src/controllers/LLMController.js`)  
  - Reads `text` from `req.body.text`.  
  - If `text` is present but not a string, it is converted to a string and trimmed.  
  - Validates:
    - `text` must be defined and non-empty → otherwise returns **400** with `{ error: 'text is required and cannot be empty' }`.
    - `text.length` must be **at least** `config.llm.minTextLength` (default **50** chars) → otherwise **400** with a clear error message.
    - `text.length` must be **≤** `config.llm.maxTextLength` (default **10000** chars) → otherwise **413** with a clear error message.
  - If validation passes, the controller calls `llmService.summarize(text)`.
  - If the service throws an error with `err.statusCode`, the controller uses that as the HTTP status; otherwise it falls back to **500**.

- **4. LLM service (single provider: Grok)** (`src/services/LLMService.js`)  
  - `LLMService.summarize(text)`:
    - Reads configuration from `config.llm` (`src/config/index.js`).
    - Uses a **single provider**:
      - `config.llm.provider` is always `'grok'`.
    - Resolves the **API key**:
      - `config.llm.apiKey` is taken from `GROK_API_KEY`.
      - If **no API key** is set, it throws an error with:
        - `message: 'LLM API key not configured'`
        - `statusCode: 503`
    - Always delegates to the Grok implementation:
      - `_grok(text, apiKey)`
  - The Grok method:
    - Constructs the HTTP request using `fetch`.
    - Sends a summarization prompt plus the user text.
    - Checks `res.ok`; on failure:
      - Throws `new Error('LLM request failed')` with a `statusCode` of:
        - **502** if the upstream status is ≥ 500.
        - **500** otherwise.
    - Parses the JSON response and safely extracts the summary text from the nested structure.
    - Returns an object:
      - `{ summary, model }`
      - `model` indicates the Gemini model used (`gemini-pro`).

- **5. Response to the client**  
  - On success, the controller returns:
    - Status **200** and JSON: `{ "summary": "<bullet points>", "model": "<model-name>" }`.
  - On failure, the controller returns:
    - Status code based on `err.statusCode` or **500**, and JSON `{ "error": "<message>" }`.

---

## Configuration and environment variables

All LLM-related configuration lives in `src/config/index.js` under `llm`:

- **Provider**
  - Only **Grok** is supported.
  - `config.llm.provider` is hardcoded to `'grok'` for simplicity.

- **API key**
  - `config.llm.apiKey` is taken from:
    - `GROK_API_KEY`
  - You **must** set `GROK_API_KEY` in your `.env` file.
  - If the key is missing, the service responds with **503 Service Unavailable**.

- **Input length limits**
  - `LLM_MAX_TEXT_LENGTH` (env) → `config.llm.maxTextLength` (default **10000**).
  - `config.llm.minTextLength` is hard-coded to **50** characters.
  - These limits are enforced in `LLMController` before any LLM call is made.

---

## Provider behavior (Grok only)

### Grok

- **Model:** `grok-4-0709`  
- **Endpoint:** `https://api.x.ai/v1/chat/completions`  
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer GROK_API_KEY`
- **Request body:**
  - `model: 'grok-4-0709'`
  - `messages`:
    - System: summarization instructions (`SUMMARY_PROMPT`).
    - User: raw `text` from the request.
  - `max_tokens: 300`
- **Response extraction:**  
  - `data.choices[0].message.content.trim()`
- **Returned JSON:** `{ summary, model: 'grok-4-0709' }`

---

## Summarization prompt

The summarization behavior is driven by a shared prompt constant in `LLMService`:

- **Prompt (paraphrased):**
  - Summarize the text in **3–6 concise bullet points**.
  - Each bullet should be **one line**.
  - Keep the total under **120 words**.

Each provider receives this same prompt (either as a system message + user text or a single combined user message), so the behavior is largely consistent across providers.

---

## Error handling and status codes

- **400 Bad Request**
  - Missing `text` or empty string.
  - `text` shorter than `config.llm.minTextLength`.
- **413 Payload Too Large**
  - `text` exceeds `config.llm.maxTextLength`.
- **429 Too Many Requests**
  - Rate limiter (10 requests/min per IP) is triggered.
- **503 Service Unavailable**
  - No LLM API key configured in the environment.
- **500 / 502 Server errors**
  - `LLM request failed` from the provider:
    - **502** when the upstream status is 5xx.
    - **500** for non-OK statuses < 500 or unexpected errors.

All error responses use the shape: `{ "error": "<message>" }`.

---

## How to use or test locally

- **1. Start the server**
  - Ensure you have installed dependencies and configured `.env` with:
    - `GROK_API_KEY`
  - Run:
    - `npm run dev` (development)  
    - or `npm start` (production)

- **2. Call the summarize endpoint**
  - Example cURL (no auth required):

```bash
curl -s -X POST http://localhost:3000/llm/summarize \
  -H "Content-Type: application/json" \
  -d '{"text":"Your long text here. Must be at least 50 characters so that the service accepts it and returns a bullet-point summary."}'
```

- **3. Inspect the response**
  - On success:
    - `{"summary":"- Point 1\n- Point 2\n- ...","model":"gpt-4o-mini"}` (model depends on provider).
  - On error:
    - `{"error":"<human-readable message>"}` with one of the status codes described above.

---

## Extending or customizing the LLM feature

- **Change the summarization style**
  - Edit the `SUMMARY_PROMPT` constant in `LLMService` to change:
    - Number of bullets.
    - Tone (formal, casual, etc.).
    - Language or formatting rules.

- **Add a new provider**
  - Add a new `_providerName(text, apiKey)` method inside `LLMService`.
  - Implement the HTTP call and response parsing.
  - Extend `summarize(text)` to route to the new method when `config.llm.provider` matches.
  - Optionally add new env vars and config wiring in `src/config/index.js`.

- **Tighten or relax limits**
  - Adjust `LLM_MAX_TEXT_LENGTH` in your `.env`.
  - If needed, change `minTextLength` in `src/config/index.js` (currently fixed at 50).

