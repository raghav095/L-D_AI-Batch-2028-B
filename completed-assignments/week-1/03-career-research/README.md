# Assignment 03 — AI Career Research Assistant

Express backend using LangChain `createAgent()`, `@langchain/google`, and `@langchain/tavily` to research current job market requirements and build a tailored learning roadmap.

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

Server runs on `http://localhost:3003` by default.

## Tests

```bash
npm test
```

## API

### `POST /career/analyze`

Request body:
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 4
}
```

## Sample Requests (`curl`)

1. **Backend Developer (India)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
   ```
2. **Frontend Developer (React skills)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru, India"}'
   ```
3. **AI Engineer (beginner, empty skills array)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
   ```
4. **Cloud / DevOps Engineer (different location + bonus `weeksAvailable`)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"DevOps Engineer","currentSkills":["Linux","Git","Docker"],"experienceLevel":"Junior","location":"United Kingdom","weeksAvailable":6}'
   ```
5. **Full Stack Developer (Python + JS)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"targetRole":"Full Stack Developer","currentSkills":["Python","JavaScript","SQL"],"experienceLevel":"Fresher","location":"Hyderabad, India"}'
   ```
6. **Missing `targetRole` (expects `400 Bad Request`)**
   ```bash
   curl -X POST http://localhost:3003/career/analyze \
     -H "Content-Type: application/json" \
     -d '{"currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}'
   ```
