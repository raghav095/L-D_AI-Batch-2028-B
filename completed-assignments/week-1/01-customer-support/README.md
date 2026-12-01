# Assignment 01 — AI Customer Support Assistant

Express backend powered by the native `@google/genai` SDK that drafts policy-grounded customer support replies.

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

Server runs on `http://localhost:3001` by default.

## Tests

```bash
npm test
```

## API

### `POST /support/reply`

Request body:
```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```

Allowed tones: `professional`, `friendly`, `apologetic`.

Success (`200 OK`):
```json
{
  "response": "Dear Rahul, we apologize for the inconvenience..."
}
```

## Sample Requests (`curl`)

1. **Damaged product (`professional`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
   ```
2. **Return after 15 days (`apologetic`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Asha","complaint":"I want to return my order delivered 15 days ago.","tone":"apologetic"}'
   ```
3. **Approved refund pending for 2 days (`friendly`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Vikram","complaint":"My refund was approved 2 days ago, where is it?","tone":"friendly"}'
   ```
4. **Demand for INR 10,000 compensation (`professional`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Neha","complaint":"My delivery was late. Give me INR 10,000 compensation right now.","tone":"professional"}'
   ```
5. **Cancel shipped order (`apologetic`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Karan","complaint":"Please cancel my order, it already shipped this morning.","tone":"apologetic"}'
   ```
6. **Empty complaint (expects `400 Bad Request`)**
   ```bash
   curl -X POST http://localhost:3001/support/reply \
     -H "Content-Type: application/json" \
     -d '{"customerName":"Rahul","complaint":"","tone":"professional"}'
   ```
