# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Express backend combining three custom store tools (`search_product`, `filter_products`, `check_stock`), a bonus bundle calculator tool (`calculate_bundle_cost`), and external `TavilySearch` inside one LangChain `createAgent()`.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and set GEMINI_API_KEY and TAVILY_API_KEY
```

## Run

```bash
npm start
```

Server runs on `http://localhost:3006` by default.

## Tests

```bash
npm test
```

## API

### `POST /shopping/chat`

Request body:
```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
}
```

## Sample Requests (`curl`)

1. **Internal product price lookup**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Price of MacBook Air?"}'
   ```
2. **Inclusive price filter + stock disclosure**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Show laptops under or equal to INR 60,000."}'
   ```
3. **Out-of-stock check**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Is Dell Inspiron available?"}'
   ```
4. **16GB laptop recommendation within INR 60,000**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
   ```
5. **External market comparison (internal + Tavily)**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Compare your ASUS Vivobook price with current online prices in India."}'
   ```
6. **Bundle within budget**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Can I buy a laptop and accessories (mouse and keyboard) within INR 60,000?"}'
   ```
7. **General question (no unnecessary tool calls)**
   ```bash
   curl -X POST http://localhost:3006/shopping/chat \
     -H "Content-Type: application/json" \
     -d '{"prompt":"What is an operating system?"}'
   ```
