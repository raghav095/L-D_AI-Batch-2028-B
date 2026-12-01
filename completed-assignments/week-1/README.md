# Week 1 — Completed Assignments

Six independent Express + Node.js backend applications implementing the Week 1 assignments.

| # | Assignment | Folder | Default Port | Endpoint | Primary Stack |
| --- | --- | --- | --- | --- | --- |
| 01 | AI Customer Support Assistant | [01-customer-support](01-customer-support/README.md) | 3001 | `POST /support/reply` | `@google/genai` |
| 02 | AI Interview Feedback System | [02-interview-evaluator](02-interview-evaluator/README.md) | 3002 | `POST /interview/evaluate` | `langchain`, `@langchain/google` |
| 03 | AI Career Research Assistant | [03-career-research](03-career-research/README.md) | 3003 | `POST /career/analyze` | `createAgent`, `@langchain/tavily` |
| 04 | AI University Helpdesk Agent | [04-university-helpdesk](04-university-helpdesk/README.md) | 3004 | `POST /helpdesk/chat` | `createAgent`, custom `tool` + `zod` |
| 05 | AI Smart Expense Assistant | [05-expense-assistant](05-expense-assistant/README.md) | 3005 | `POST /expenses/chat` | `createAgent`, 4 custom tools + `zod` |
| 06 | AI Shopping Advisor & Market Comparison | [06-shopping-advisor](06-shopping-advisor/README.md) | 3006 | `POST /shopping/chat` | `createAgent`, 3 custom tools + Tavily |

## Quick Setup (per assignment)

```bash
cd completed-assignments/week-1/<assignment-folder>
npm install
cp .env.example .env
# Add your GEMINI_API_KEY (and TAVILY_API_KEY for 03 and 06) in .env
npm test
npm start
```
