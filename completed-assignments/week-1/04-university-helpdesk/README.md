# Assignment 04 — AI University Helpdesk Agent

Express backend using LangChain `createAgent()` and a Zod-validated custom tool (`get_university_information`) to answer university policy questions without guessing.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and set GEMINI_API_KEY
```

## Run

```bash
npm start
```

Server runs on `http://localhost:3004` by default.

## Tests

```bash
npm test
```

## API

### `POST /helpdesk/chat`

Request body:
```json
{
  "prompt": "What happens if my attendance is 70%?"
}
```

## Sample Requests (`curl`)

1. **Library hours paraphrase**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Can I enter the library at 9 PM?"}'
   ```
2. **Fee payment deadline**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"When must I pay fees?"}'
   ```
3. **Attendance threshold**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Is 70% attendance enough?"}'
   ```
4. **Multi-topic question (exams + fees)**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"When are exams and fees due?"}'
   ```
5. **Missing information**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"What is the hostel Wi-Fi password?"}'
   ```
6. **Scholarship eligibility (not guarantee)**
   ```bash
   curl -X POST http://localhost:3004/helpdesk/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
   ```
