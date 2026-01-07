import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Grocery Insights endpoint
  app.post("/api/grocery-insights", async (req: Request, res: Response) => {
    try {
      const { groceryItems } = req.body;
      
      if (!groceryItems || !Array.isArray(groceryItems)) {
        return res.status(400).json({ error: "groceryItems array is required" });
      }

      const itemsList = groceryItems
        .map((item: { name: string; quantity: number; category: string; purchased: boolean }) => 
          `- ${item.name} (${item.quantity}x, ${item.category}, ${item.purchased ? 'purchased' : 'not purchased'})`)
        .join('\n');

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `You are a helpful grocery shopping assistant. Analyze the user's grocery list and provide:
1. Smart suggestions for items they might be missing based on common shopping patterns
2. Meal ideas they could make with their current items
3. Budget-saving tips related to their items
4. Storage tips for perishables in their list

Keep responses concise and practical. Format as JSON with keys: suggestions, mealIdeas, budgetTips, storageTips (each as an array of strings).`
          },
          {
            role: "user",
            content: itemsList.length > 0 
              ? `Here's my grocery list:\n${itemsList}`
              : "I don't have any items in my grocery list yet. Give me general grocery shopping tips."
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1024,
      });

      const content = completion.choices[0]?.message?.content || "{}";
      const insights = JSON.parse(content);
      
      res.json(insights);
    } catch (error) {
      console.error("Error generating grocery insights:", error);
      res.status(500).json({ error: "Failed to generate insights" });
    }
  });

  // Quick AI chat for grocery questions
  app.post("/api/grocery-chat", async (req: Request, res: Response) => {
    try {
      const { message, groceryContext } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "message is required" });
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `You are a friendly grocery shopping assistant. Help users with questions about:
- Recipe suggestions based on ingredients
- Substitutes for ingredients
- Storage tips for food items
- Nutritional information
- Shopping tips and budget advice

Be concise and helpful. ${groceryContext ? `User's current grocery list context: ${groceryContext}` : ''}`
          },
          {
            role: "user",
            content: message
          }
        ],
        max_tokens: 512,
      });

      const reply = completion.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
      
      res.json({ reply });
    } catch (error) {
      console.error("Error in grocery chat:", error);
      res.status(500).json({ error: "Failed to get response" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
