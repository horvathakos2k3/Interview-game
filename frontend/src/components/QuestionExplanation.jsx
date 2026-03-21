import React from "react";

export default function QuestionExplanation({
  explanation,
  isLastQuestion,
  onNextQuestion,
}) {
  return (
    <div className="bg-blue-50 rounded-xl p-6 shadow-lg">
      <h4 className="font-semibold text-blue-800 mb-3">📖 Magyarázat:</h4>
      <p className="text-blue-700 mb-4">{explanation}</p>

      <button
        onClick={onNextQuestion}
        className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 transition-all duration-300"
      >
        {isLastQuestion ? "Eredmények megtekintése 🏁" : "Következő kérdés →"}
      </button>
    </div>
  );
}