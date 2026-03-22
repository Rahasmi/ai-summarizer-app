# Design Document: Text Summarizer

## Overview

The text summarizer is a full-stack web application that accepts unstructured text and returns a structured summary via an LLM API. The backend constructs a strict JSON-requesting prompt, calls the Groq API (OpenAI-compatible), validates the response schema, and returns a `SummaryResult` to the frontend. The frontend manages input, loading, error, and result states in a single React component tree.

The key architectural constraint is that the LLM API key never leaves the server.

---

## Architecture

```
User (Browser)
    │
    ▼
Frontend (React + Vite) ──POST /api/summarize──▶ Backend (Node.js + Express)
                                                        │
                                                        ▼
                                                  Groq LLM API
                                                  (OpenAI-compatible)
```

Request flow:
1. User submits text via textarea or file upload
2. Frontend validates client-side (non-empty, ≤50,000 chars) then POSTs to `/api/summarize`
3. Backend validates input, constructs prompt, calls LLM
4. Backend strips markdown fences, parses JSON, validates SummaryResult schema
5. Backend returns SummaryResult (HTTP 200) or a structured error (4xx/5xx)
6. Frontend renders result or error

---

## Project Structure

```
text-summarizer/
  client/
    src/
      App.jsx           — root component, owns all state
      main.jsx          — React entry point
      components/
        ResultCard.jsx  — pure display component for SummaryResult
    index.html
    package.json
  server/
    src/
      index.js          — Express app entry point
      summarizer.js     — LLM orchestration
      prompt.js         — prompt construction
      validate.js       — input and schema validation
    .env.example
    package.json
  README.md
  .gitignore
```

---

## Components and Interfaces

### Frontend

**`App.jsx`** — root component, owns all state:
- `inputText: string` — current textarea value
- `loading: boolean` — true while request is in flight
- `error: string | null` — error message to display
- `result: SummaryResult | null` — last successful result

**`ResultCard.jsx`** — pure display component:
- Props: `result: SummaryResult`
- Renders `summary`, `keyPoints` as `<ol>`, `sentiment` as a styled badge

### Backend

**`index.js`** — Express app entry point:
- Loads dotenv, checks API key at startup
- Mounts CORS and JSON middleware
- Registers `POST /api/summarize` route

**`validate.js`**:
- `validateInput(body)` — checks inputText is a non-empty string ≤50,000 chars
- `validateSummaryResult(obj)` — checks schema conformance

**`prompt.js`**:
- `buildPrompt(inputText)` — returns `{ systemMessage, userMessage }`

**`summarizer.js`**:
- `summarize(inputText)` — calls LLM, strips fences, parses JSON, validates schema

---

## API Contract

```
POST /api/summarize
Content-Type: application/json

Request:  { "inputText": string }

Success (200):
{
  "summary": string,
  "keyPoints": [string, string, string],
  "sentiment": "positive" | "neutral" | "negative"
}

Error (400 | 500 | 502 | 503 | 504):
{ "error": string }
```

---

## Data Models

### SummaryResult
```js
{
  summary: string,                                   // one sentence
  keyPoints: [string, string, string],               // exactly 3
  sentiment: "positive" | "neutral" | "negative"
}
```

### Environment Variables
```
OPENAI_API_KEY      — Groq API key
OPENAI_BASE_URL     — https://api.groq.com/openai/v1
OPENAI_MODEL        — llama-3.3-70b-versatile
PORT                — 3001
FRONTEND_ORIGIN     — http://localhost:5173
```

---

## Prompt Design

System message instructs the LLM to:
- Return ONLY a valid JSON object — no markdown, no prose
- Include `summary` (one sentence), `keyPoints` (exactly 3 strings), `sentiment` (enum)

Fence stripping before JSON.parse:
```js
text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim()
```

---

## Error Handling Table

| Scenario | HTTP Status |
|---|---|
| Missing/empty inputText | 400 |
| inputText not a string | 400 |
| inputText > 50,000 chars | 400 |
| OPENAI_API_KEY not set | 503 |
| LLM returns 4xx/5xx | 502 |
| LLM response fails schema | 502 |
| LLM request timeout | 504 |
| Unhandled exception | 500 |
