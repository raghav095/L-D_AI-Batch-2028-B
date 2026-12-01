# Assignment 05 — AI Smart Expense Assistant

Express backend using LangChain `createAgent()` and four deterministic custom tools (plus the bonus `add_expense` tool with explicit authorization) backed by Zod schemas.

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

Server runs on `http://localhost:3005` by default.

## Tests

```bash
npm test
```

## API

### `POST /expenses/chat`

Request body:
```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```

Optional bonus flag: `"allowExpenseMutation": true` (explicit user authorization required for `add_expense`; changes are in-memory and reset on restart).

## Sample Requests (`curl`)

1. **Total spending**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"How much have I spent?"}'
   ```
2. **Category spending**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"How much did I spend on food?"}'
   ```
3. **Highest category + remaining budget**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
   ```
4. **Proposed purchase check**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Can I spend another INR 8,000?"}'
   ```
5. **Budgeting advice grounded in data**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"How can I reduce expenses?"}'
   ```
6. **Unknown category**
   ```bash
   curl -X POST http://localhost:3005/expenses/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"How much did I spend on rent?"}'
   ```
