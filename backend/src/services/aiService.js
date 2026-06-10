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

// System instruction that defines the chatbot's role
const CHAT_SYSTEM_PROMPT = `You are a friendly and knowledgeable tutor helping
students prepare for IT job interviews. Answer questions about programming,
algorithms, databases, web development, system design, and related CS topics.
Keep answers clear and concise. If a question is unrelated to IT or interview
preparation, politely steer the conversation back to those topics.`;

// Multi-turn chat. `history` is an array of { role, text }, where role is
// "user" or "model". Returns the assistant's reply text.
export async function chat(history) {
  const ai = getClient();
  if (!ai) {
    const err = new Error("AI service is not configured");
    err.code = "AI_NOT_CONFIGURED";
    throw err;
  }

  // Convert our simple {role, text} list into the SDK's expected shape
  const contents = history.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }));

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents,
        config: {
          systemInstruction: CHAT_SYSTEM_PROMPT,
        },
      });
      return response.text;
    } catch (err) {
      const isOverloaded = err?.status === 503;
      const isLastAttempt = attempt === maxAttempts;
      if (!isOverloaded || isLastAttempt) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}