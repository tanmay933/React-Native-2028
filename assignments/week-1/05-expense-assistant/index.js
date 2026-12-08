import "dotenv/config";
import express from "express";
import { GoogleGenAI, Type } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in environment variables");
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 20000 },
});

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

const monthlyBudget = 20000;

// Deterministic JavaScript business logic
function computeTotalExpenses() {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  return { currency: "INR", totalExpenses: total, transactionCount: expenses.length };
}

function computeCategoryExpenses(rawCategory) {
  const normalized = rawCategory.trim().toLowerCase();
  const matching = expenses.filter((item) => item.category.toLowerCase() === normalized);

  if (matching.length === 0) {
    return {
      found: false,
      category: normalized,
      currency: "INR",
      message: `No recorded expenses found for category '${normalized}'.`,
    };
  }

  const total = matching.reduce((sum, item) => sum + item.amount, 0);
  return {
    found: true,
    category: normalized,
    currency: "INR",
    totalAmount: total,
    transactionCount: matching.length,
  };
}

function computeExpenseBreakdown() {
  const grouped = expenses.reduce((acc, item) => {
    const key = item.category.toLowerCase();
    acc[key] = (acc[key] || 0) + item.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(grouped)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    currency: "INR",
    breakdown: grouped,
    rankedCategories: sortedCategories,
    highestCategory: sortedCategories[0] ?? null,
  };
}

function computeBudgetStatus(proposedSpend) {
  const { totalExpenses } = computeTotalExpenses();
  const remainingBalance = monthlyBudget - totalExpenses;

  const base = {
    currency: "INR",
    monthlyBudget,
    totalExpenses,
    remainingBalance,
    isOverBudget: remainingBalance < 0,
  };

  if (typeof proposedSpend === "number" && Number.isFinite(proposedSpend) && proposedSpend > 0) {
    const postSpendRemaining = remainingBalance - proposedSpend;
    return {
      ...base,
      proposedSpend,
      canAfford: postSpendRemaining >= 0,
      postSpendRemaining,
      shortfall: postSpendRemaining < 0 ? Math.abs(postSpendRemaining) : 0,
    };
  }

  return base;
}

function executeTool(name, args = {}) {
  switch (name) {
    case "get_total_expenses": {
      console.log("[Assignment 05][Tool Execution] get_total_expenses");
      const res = computeTotalExpenses();
      console.log("[Assignment 05][Tool Result]", JSON.stringify(res));
      return res;
    }
    case "get_category_expenses": {
      const category = args?.category ?? "";
      console.log(`[Assignment 05][Tool Execution] get_category_expenses(category="${category}")`);
      const res = computeCategoryExpenses(String(category));
      console.log("[Assignment 05][Tool Result]", JSON.stringify(res));
      return res;
    }
    case "get_expense_breakdown": {
      console.log("[Assignment 05][Tool Execution] get_expense_breakdown");
      const res = computeExpenseBreakdown();
      console.log("[Assignment 05][Tool Result]", JSON.stringify(res));
      return res;
    }
    case "get_budget_status": {
      const proposedSpend = args?.proposedSpend;
      console.log(`[Assignment 05][Tool Execution] get_budget_status(proposedSpend=${proposedSpend ?? "none"})`);
      const res = computeBudgetStatus(proposedSpend);
      console.log("[Assignment 05][Tool Result]", JSON.stringify(res));
      return res;
    }
    default:
      return { error: `Unknown tool '${name}'.` };
  }
}

const SYSTEM_PROMPT = `You are an AI Smart Expense Assistant helping a user understand their monthly spending and budget in INR.

### RULES
1. NEVER calculate totals, category sums, or remaining budget in your head. ALWAYS call the provided tools to retrieve exact numbers.
2. For combined questions (e.g., highest spending category AND remaining budget), call multiple tools as needed.
3. If the user asks whether they can afford a specific additional purchase (e.g., "Can I spend another INR 8,000?"), call 'get_budget_status' with 'proposedSpend' so the exact shortfall or remaining balance is computed deterministically.
4. If a category has no records (found: false), state clearly that there are no recorded expenses for that category rather than inventing numbers.
5. When offering budgeting or cost-reduction advice, ground your recommendations in the actual category breakdown (for example, highlighting the highest discretionary spending categories).
6. Return only clear, natural-language text to the user.`;

const tools = [
  {
    functionDeclarations: [
      {
        name: "get_total_expenses",
        description: "Calculate the total expenditure across all recorded expenses in INR.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "get_category_expenses",
        description:
          "Get total expenditure in INR for a specific expense category (e.g., food, travel, shopping, entertainment, utilities).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "The expense category name to query.",
            },
          },
          required: ["category"],
        },
      },
      {
        name: "get_expense_breakdown",
        description: "Get spending grouped and ranked by category in INR, identifying the highest spending category.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: "get_budget_status",
        description:
          "Check the monthly budget, total spent, and remaining balance in INR. Optionally pass proposedSpend to deterministically check if a new expense fits within the remaining budget.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            proposedSpend: {
              type: Type.NUMBER,
              description: "Optional proposed expense amount in INR to check against remaining budget.",
            },
          },
        },
      },
    ],
  },
];

async function runExpenseAgent(userPrompt) {
  const contents = [{ role: "user", parts: [{ text: userPrompt }] }];

  for (let step = 0; step < 6; step++) {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools,
        temperature: 0.2,
      },
    });

    const candidate = response?.candidates?.[0];
    const modelParts = candidate?.content?.parts ?? [];
    const functionCalls = response?.functionCalls ?? [];

    if (functionCalls.length > 0) {
      contents.push({ role: "model", parts: modelParts });

      const responseParts = [];
      for (const call of functionCalls) {
        const toolOutput = executeTool(call.name, call.args ?? {});
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: toolOutput,
          },
        });
      }

      contents.push({ role: "user", parts: responseParts });
      continue;
    }

    return (response?.text ?? "").trim();
  }

  return "";
}

const app = express();
app.use(express.json());

app.post("/expenses/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "prompt must be a non-empty string." });
  }

  try {
    const responseText = await runExpenseAgent(prompt.trim());
    if (!responseText) {
      return res.status(502).json({ error: "Agent returned an empty response." });
    }

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error("[Assignment 05] Agent error:", error.message);
    return res.status(502).json({ error: "Expense assistant service failed." });
  }
});

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Assignment 05 (Smart Expense Assistant) running on http://localhost:${PORT}`);
});
