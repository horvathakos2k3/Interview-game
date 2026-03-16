import React from "react";

export default function QuizProgress({ currentQuestionIndex, totalQuestions }) {
  const progress = totalQuestions > 0
    ? ((currentQuestionIndex + 1) / totalQuestions) * 100
    : 0;

  return (
    <div className="mb-8">
      <div className="bg-white/20 rounded-full h-3 overflow-hidden">
        <div
          className="bg-gradient-to-r from-green-400 to-blue-500 h-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}