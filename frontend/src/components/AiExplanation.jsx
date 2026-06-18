import React, { useState } from "react";
import { requestExplanation } from "../services/aiApi.js";

export default function AiExplanation({ question, userAnswerId, correctAnswerId }) {
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExplain = async () => {
    setLoading(true);
    setError("");
    try {
      const answers = question.answers || [];
      const payload = {
        questionText: question.question_text,
        options: answers.map((a) => a.option_text),
correctAnswer:
          answers.find((a) => a.id === correctAnswerId)?.option_text || "",        userAnswer:
          answers.find((a) => a.id === userAnswerId)?.option_text ||
          "(no answer given)",
      };
      const res = await requestExplanation(payload);
      setExplanation(res.data.explanation);
    } catch (err) {
      console.error("Failed to get AI explanation:", err);
      setError(err.message || "Failed to get explanation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      {!explanation && (
        <button
          onClick={handleExplain}
          disabled={loading}
          className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
        >
          {loading ? "Thinking... 🤔" : "🤖 Explain with AI"}
        </button>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {explanation && (
        <div className="rounded-xl bg-purple-50 p-4">
          <h4 className="mb-2 font-semibold text-purple-800">
            🤖 AI explanation
          </h4>
          <p className="whitespace-pre-line text-purple-700">{explanation}</p>
        </div>
      )}
    </div>
  );
}