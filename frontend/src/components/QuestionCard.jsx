import React from "react";

export default function QuestionCard({
  currentQuestion,
  selectedAnswers = {},
  isQuizActive,
  onSelectAnswer,
}) {
  const hasAnswered = Boolean(selectedAnswers[currentQuestion.id]?.answerId);

  return (
    <div className="bg-white rounded-xl p-8 mb-8 shadow-2xl">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6">
        {currentQuestion.question_text}
      </h3>

      <div className="space-y-4">
        {currentQuestion.answers.map((answer) => {
          const isSelected = selectedAnswers[currentQuestion.id]?.answerId === answer.id;
          const isCorrect = answer.is_correct;

          let buttonClass =
            "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ";

          if (hasAnswered) {
            if (isCorrect) {
              buttonClass += "bg-green-100 border-green-500 text-green-800";
            } else if (isSelected && !isCorrect) {
              buttonClass += "bg-red-100 border-red-500 text-red-800";
            } else {
              buttonClass += "bg-gray-100 border-gray-300 text-gray-600";
            }
          } else {
            if (isSelected) {
              buttonClass += "bg-blue-100 border-blue-500 text-blue-800";
            } else {
              buttonClass +=
                "bg-gray-50 border-gray-300 text-gray-800 hover:bg-gray-100 hover:border-gray-400";
            }
          }

          return (
            <button
              key={answer.id}
              onClick={() => onSelectAnswer(currentQuestion.id, answer.id)}
              disabled={hasAnswered || !isQuizActive}
              className={buttonClass}
            >
              <span className="font-medium">
                {String.fromCharCode(65 + (answer.option_order - 1))})
              </span>{" "}
              {answer.option_text}

              {hasAnswered && isCorrect && (
                <span className="float-right text-green-600 font-bold">✓</span>
              )}

              {hasAnswered && isSelected && !isCorrect && (
                <span className="float-right text-red-600 font-bold">✗</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}