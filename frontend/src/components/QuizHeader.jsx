import React from "react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function QuizHeader({
  selectedCategory,
  currentQuestionIndex,
  totalQuestions,
  timeLeft,
  score,
  onGoHome,
}) {
  return (
    <div className="flex justify-between items-center mb-8">
      <button
        onClick={onGoHome}
        className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
      >
        🏠 Főoldal
      </button>

      <div className="text-white text-center">
        <h2 className="text-2xl font-bold">{selectedCategory?.display_name}</h2>
        <p className="text-gray-300">
          Kérdés {currentQuestionIndex + 1} / {totalQuestions}
        </p>
      </div>

      <div className="text-white text-right">
        <div className="text-xl font-bold">⏰ {formatTime(timeLeft)}</div>
        <div className="text-sm text-gray-300">Pontszám: {score}</div>
      </div>
    </div>
  );
}