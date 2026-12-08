# Assignment 03 — AI Career Research Assistant

Search-enabled career advisor using LangChain `createAgent()`, Gemini, and `@langchain/tavily`. Includes optional `weeksAvailable` bonus support.

## Setup

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY and TAVILY_API_KEY in .env
npm start
```

## Endpoint

`POST /career/analyze`

### Sample Test Requests (curl)

1. **Backend Developer (India):**
```bash
curl -X POST http://localhost:3003/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```
2. **Frontend Developer (Bengaluru):**
```bash
curl -X POST http://localhost:3003/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","React"],"experienceLevel":"Fresher","location":"Bengaluru"}'
```
3. **AI Engineer with zero prior skills:**
```bash
curl -X POST http://localhost:3003/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}'
```
4. **Different location + bonus custom weeksAvailable:**
```bash
curl -X POST http://localhost:3003/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"Full Stack Developer","currentSkills":["Python","React"],"experienceLevel":"Junior (1 year)","location":"Germany","weeksAvailable":6}'
```
5. **Validation failure (HTTP 400):**
```bash
curl -X POST http://localhost:3003/career/analyze -H "Content-Type: application/json" -d '{"targetRole":"","currentSkills":["Java"],"experienceLevel":"Fresher","location":"India"}'
```
