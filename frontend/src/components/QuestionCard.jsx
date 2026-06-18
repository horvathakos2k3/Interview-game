import React from "react";

export default function QuestionCard({
  currentQuestion,
  selectedAnswers = {},
  isQuizActive,
  onSelectAnswer,
}) {
  const reveal = selectedAnswers[currentQuestion.id];
  const hasAnswered = Boolean(reveal?.answerId);

  return (
    <div className="bg-white rounded-xl p-8 mb-8 shadow-2xl">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6">
        {currentQuestion.question_text}
      </h3>

      <div className="space-y-4">
{currentQuestion.answers.map((answer, index) => {
            const isSelected = reveal?.answerId === answer.id;
          const isCorrectOption = reveal?.correctAnswerId === answer.id;

          let buttonClass =
            "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ";

          if (hasAnswered) {
            if (isCorrectOption) {
              buttonClass += "bg-green-100 border-green-500 text-green-800";
            } else if (isSelected && !isCorrectOption) {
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
                {String.fromCharCode(65 + index)})
              </span>{" "}
              {answer.option_text}

              {hasAnswered && isCorrectOption && (
                <span className="float-right text-green-600 font-bold">✓</span>
              )}

              {hasAnswered && isSelected && !isCorrectOption && (
                <span className="float-right text-red-600 font-bold">✗</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}