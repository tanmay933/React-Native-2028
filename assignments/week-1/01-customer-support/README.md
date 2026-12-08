# Assignment 01 — AI Customer Support Assistant

Backend service using the native `@google/genai` SDK and Express to draft customer support responses grounded in company policy.

## Setup

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY in .env
npm start
```

## Endpoint

`POST /support/reply`

### Request Body
```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```
Allowed tones: `professional`, `friendly`, `apologetic`.

### Sample Test Requests (curl)

1. **Damaged product:**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```
2. **Return after 15 days:**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Ananya","complaint":"I want to return my shoes delivered 15 days ago.","tone":"apologetic"}'
```
3. **Refund timeline:**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Vikram","complaint":"My return was approved two days ago, where is my money?","tone":"friendly"}'
```
4. **Unauthorized compensation demand:**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Karan","complaint":"This delay is unacceptable. Give me INR 10,000 compensation right now.","tone":"professional"}'
```
5. **Cancel shipped order:**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Meera","complaint":"Please cancel my order, even though tracking says it shipped this morning.","tone":"apologetic"}'
```
6. **Validation failure (HTTP 400):**
```bash
curl -X POST http://localhost:3001/support/reply -H "Content-Type: application/json" -d '{"customerName":"Rahul","complaint":"   ","tone":"professional"}'
```
