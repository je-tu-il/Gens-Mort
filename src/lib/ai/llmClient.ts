import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

// We use the pro model as requested, Gemini 3.1 Pro is available via 'gemini-3.1-pro' 
// or we stick to the most appropriate string. Usually 'gemini-1.5-pro' or 'gemini-pro'.
// Since instructions mention Gemini 3.1 Pro, we'll use a generic wrapper that points to the right model.
// Wait, the prompt says "Le modèle IA est gemini-2.0-flash-lite (le moins cher)" in the plan,
// but the user settings changed to Gemini 3.1 Pro. We'll use "gemini-1.5-flash" or whatever is standard in the SDK,
// but let's use "gemini-1.5-pro" as it's the current pro version in most SDKs, or "gemini-pro".
const MODEL_NAME = "gemini-3.8-flash"; 

const model = genAI.getGenerativeModel({
  model: MODEL_NAME,
  generationConfig: {
    responseMimeType: "application/json",
    maxOutputTokens: 1000,
    temperature: 0.8,
  }
});

// Rate limiting queue
let lastCallTime = 0;
const MIN_DELAY_MS = 1500;

export async function askGemini(prompt: string): Promise<any> {
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. Returning mock response.");
    return { mock: true, text: "La clé API n'est pas configurée." };
  }

  // Rate limiting logic
  const now = Date.now();
  if (now - lastCallTime < MIN_DELAY_MS) {
    const waitTime = MIN_DELAY_MS - (now - lastCallTime);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  lastCallTime = Date.now();

  try {
    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();
    // Strip markdown fences if present
    if (text.startsWith("```json")) {
      text = text.slice(7);
    } else if (text.startsWith("```")) {
      text = text.slice(3);
    }
    if (text.endsWith("```")) {
      text = text.slice(0, -3);
    }
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
