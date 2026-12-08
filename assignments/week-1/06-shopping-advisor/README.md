# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Multi-tool agent combining internal catalogue tools (`search_product`, `filter_products`, `check_stock`, plus bonus `calculate_bundle_price`) with external `@langchain/tavily` web research.

## Setup

```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY and TAVILY_API_KEY in .env
npm start
```

## Endpoint

`POST /shopping/chat`

### Sample Test Requests (curl)

1. **Budget + RAM + Stock recommendation:**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```
2. **Internal product price lookup:**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is the price of MacBook Air in your store?"}'
```
3. **Stock check on out-of-stock item:**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Is Dell Inspiron available right now?"}'
```
4. **Laptop + accessories bundle within budget:**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Suggest a laptop and accessories bundle within INR 60,000 from your store."}'
```
5. **External online price comparison (triggers Tavily + internal tool):**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"Compare your ASUS Vivobook price with current online prices in India."}'
```
6. **General question (no tools needed):**
```bash
curl -X POST http://localhost:3006/shopping/chat -H "Content-Type: application/json" -d '{"prompt":"What is an operating system?"}'
```
