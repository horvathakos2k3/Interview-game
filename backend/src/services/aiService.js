import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-2.5-flash";

// Lazily create the client so the app still boots if the key is missing
let client = null;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

// Build the prompt that asks Gemini to explain a quiz question
function buildPrompt({ questionText, options, correctAnswer, userAnswer }) {
  const optionsList = options.map((o, i) => `${i + 1}. ${o}`).join("\n");

  return `You are a helpful tutor for IT job interview preparation.
A student answered a multiple-choice question. Explain clearly and concisely
(in 3-5 sentences) why the correct answer is right, and if the student was
wrong, gently explain why their choice was incorrect.

Question: ${questionText}

Options:
${optionsList}

Correct answer: ${correctAnswer}
Student's answer: ${userAnswer}

Write the explanation in English, in a friendly and encouraging tone.`;
}

// Ask Gemini to explain a question. Retries a few times on transient 503s.
export async function explainQuestion(payload) {
  const ai = getClient();
  if (!ai) {
    const err = new Error("AI service is not configured");
    err.code = "AI_NOT_CONFIGURED";
    throw err;
  }

  const prompt = buildPrompt(payload);
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
      });
      return response.text;
    } catch (err) {
      const isOverloaded = err?.status === 503;
      const isLastAttempt = attempt === maxAttempts;

      if (!isOverloaded || isLastAttempt) {
        throw err;
      }

      // Wait a bit before retrying (exponential backoff: 1s, 2s)
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}