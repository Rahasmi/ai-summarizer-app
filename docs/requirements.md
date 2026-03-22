# Requirements Document

## Introduction

A small full-stack web application that accepts unstructured text (via textarea or file upload) and produces a structured summary using an LLM API. The app consists of a React + Vite frontend and a Node.js + Express backend. The backend validates input, calls an OpenAI-compatible LLM API with a structured prompt, and returns a JSON response containing a one-sentence summary, three key points, and a sentiment label. The frontend displays results in a clean, readable UI with loading and error states.

## Glossary

- **App**: The full-stack text summarizer application (frontend + backend combined)
- **Frontend**: The React + Vite single-page application served to the user's browser
- **Backend**: The Node.js + Express HTTP server that handles API requests
- **LLM_Client**: The OpenAI-compatible SDK instance used by the Backend to call the language model API
- **Summarizer**: The Backend service responsible for constructing the LLM prompt and parsing the response
- **SummaryResult**: A structured JSON object with fields: `summary` (string), `keyPoints` (array of 3 strings), `sentiment` ("positive" | "neutral" | "negative")
- **InputText**: The raw unstructured text submitted by the user, either typed/pasted or extracted from an uploaded file

## Requirements

### Requirement 1: Text Input via Textarea

**User Story:** As a user, I want to paste or type text into a textarea, so that I can summarize content without needing a file.

#### Acceptance Criteria

1. THE Frontend SHALL render a textarea that accepts multi-line text input.
2. WHEN the textarea contains text and the user submits the form, THE Frontend SHALL send the InputText to the Backend.
3. IF the textarea is empty and the user attempts to submit, THEN THE Frontend SHALL display a validation message indicating that input is required, without sending a request to the Backend.

---

### Requirement 2: File Upload Input

**User Story:** As a user, I want to upload a plain-text file, so that I can summarize documents without manually copying their contents.

#### Acceptance Criteria

1. THE Frontend SHALL render a file upload control that accepts plain-text files.
2. WHEN a file is selected, THE Frontend SHALL read the file contents and populate the InputText for submission.
3. IF the selected file exceeds 50,000 characters after reading, THEN THE Frontend SHALL display an error message and SHALL NOT submit the request.
4. IF the selected file cannot be read, THEN THE Frontend SHALL display an error message describing the failure.

---

### Requirement 3: Summarization API Endpoint

**User Story:** As a developer, I want a POST /api/summarize endpoint, so that the Frontend can request structured summaries from the Backend.

#### Acceptance Criteria

1. THE Backend SHALL expose a `POST /api/summarize` endpoint that accepts a JSON body with an `inputText` field.
2. WHEN a valid request is received, THE Summarizer SHALL construct a structured prompt instructing the LLM_Client to return a JSON object matching the SummaryResult schema.
3. WHEN the LLM_Client returns a valid response, THE Backend SHALL respond with HTTP 200 and the SummaryResult JSON object.
4. THE Backend SHALL set CORS headers to allow requests from the configured Frontend origin.

---

### Requirement 4: Input Validation on the Backend

**User Story:** As a developer, I want the Backend to validate incoming requests, so that invalid inputs are rejected before reaching the LLM API.

#### Acceptance Criteria

1. IF the request body is missing the `inputText` field or the field is an empty string, THEN THE Backend SHALL respond with HTTP 400 and a descriptive error message.
2. IF the `inputText` field exceeds 50,000 characters, THEN THE Backend SHALL respond with HTTP 400 and an error message stating the character limit.
3. THE Backend SHALL respond with HTTP 400 for all validation failures before invoking the LLM_Client.

---

### Requirement 5: LLM API Integration

**User Story:** As a developer, I want the Backend to call an OpenAI-compatible LLM API with a structured prompt, so that the response can be reliably parsed into a SummaryResult.

#### Acceptance Criteria

1. THE Summarizer SHALL send a prompt to the LLM_Client that explicitly requests a JSON response conforming to the SummaryResult schema.
2. THE Summarizer SHALL instruct the LLM_Client to return exactly three key points in the `keyPoints` array.
3. THE Summarizer SHALL instruct the LLM_Client to classify sentiment as exactly one of: "positive", "neutral", or "negative".
4. WHEN the LLM_Client returns a response, THE Summarizer SHALL parse the response body as JSON to extract the SummaryResult.
5. IF the parsed response does not conform to the SummaryResult schema, THEN THE Backend SHALL respond with HTTP 502 and an error message indicating a malformed model response.

---

### Requirement 6: Missing API Key Handling

**User Story:** As a developer, I want the Backend to detect a missing API key at startup, so that misconfiguration is surfaced immediately.

#### Acceptance Criteria

1. WHEN the Backend starts, THE Backend SHALL check for the presence of the `OPENAI_API_KEY` environment variable.
2. IF the `OPENAI_API_KEY` environment variable is absent or empty at startup, THEN THE Backend SHALL log a warning message.
3. IF a summarization request is received and the `OPENAI_API_KEY` is absent or empty, THEN THE Backend SHALL respond with HTTP 503.

---

### Requirement 7: LLM API Failure Handling

**User Story:** As a developer, I want the Backend to handle LLM API failures gracefully.

#### Acceptance Criteria

1. IF the LLM_Client returns an HTTP error status (4xx or 5xx), THEN THE Backend SHALL respond with HTTP 502.
2. IF the LLM_Client request times out, THEN THE Backend SHALL respond with HTTP 504.
3. IF any unhandled exception occurs during summarization, THEN THE Backend SHALL respond with HTTP 500 and log the full error server-side.

---

### Requirement 8: Results Display

**User Story:** As a user, I want to see the structured summary displayed clearly.

#### Acceptance Criteria

1. WHEN a SummaryResult is received, THE Frontend SHALL display the `summary` field as a single sentence.
2. WHEN a SummaryResult is received, THE Frontend SHALL display the `keyPoints` array as an ordered list of three items.
3. WHEN a SummaryResult is received, THE Frontend SHALL display the `sentiment` field as a labeled badge with distinct style per value.

---

### Requirement 9: Loading State

**User Story:** As a user, I want to see a loading indicator while the summary is being generated.

#### Acceptance Criteria

1. WHEN a summarization request is in flight, THE Frontend SHALL display a loading indicator and disable the submit button.
2. WHEN the request completes, THE Frontend SHALL remove the loading indicator and re-enable the submit button.

---

### Requirement 10: Frontend Error Display

**User Story:** As a user, I want to see a clear error message when something goes wrong.

#### Acceptance Criteria

1. WHEN the Backend responds with an error status, THE Frontend SHALL display the error message in a visible section.
2. WHEN a network failure occurs, THE Frontend SHALL display a network error message.
3. WHEN a new request is submitted, THE Frontend SHALL clear any previously displayed error.

---

### Requirement 11: Environment Configuration

**User Story:** As a developer, I want a documented environment configuration example.

#### Acceptance Criteria

1. THE App SHALL include a `.env.example` file in the backend directory.
2. THE `.env.example` SHALL include: `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `PORT`, and `FRONTEND_ORIGIN`.
3. THE Backend SHALL read configuration exclusively from environment variables loaded via `dotenv`.
