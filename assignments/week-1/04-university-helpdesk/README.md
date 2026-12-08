# Assignment 04 — AI University Helpdesk Agent

Custom-tool LangChain agent that retrieves internal university policies using `get_university_information` with Zod validation.

## Setup

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY in .env
npm start
```

## Endpoint

`POST /helpdesk/chat`

### Sample Test Requests (curl)

1. **Library hours paraphrase:**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Can I enter the library at 9 PM?"}'
```
2. **Attendance check:**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What happens if my attendance is 70%?"}'
```
3. **Multi-topic query (exams + fees):**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"When are exams and fees due?"}'
```
4. **Scholarship nuance:**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}'
```
5. **Unknown policy:**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":"What is the hostel Wi-Fi password?"}'
```
6. **Validation failure (HTTP 400):**
```bash
curl -X POST http://localhost:3004/helpdesk/chat -H "Content-Type: application/json" -d '{"prompt":""}'
```
