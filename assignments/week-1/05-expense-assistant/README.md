# Assignment 05 — AI Smart Expense Assistant

Multi-tool LangChain agent with four deterministic JavaScript financial tools (`get_total_expenses`, `get_category_expenses`, `get_expense_breakdown`, `get_budget_status`).

## Setup

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY in .env
npm start
```

## Endpoint

`POST /expenses/chat`

### Sample Test Requests (curl)

1. **Combined highest category + remaining budget:**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```
2. **Total expenditure:**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much have I spent in total this month?"}'
```
3. **Specific category (food):**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on food?"}'
```
4. **Proposed spend affordability check:**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"Can I spend another INR 8,000?"}'
```
5. **Grounded budgeting advice:**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How can I reduce my expenses?"}'
```
6. **Unknown category:**
```bash
curl -X POST http://localhost:3005/expenses/chat -H "Content-Type: application/json" -d '{"prompt":"How much did I spend on rent?"}'
```
