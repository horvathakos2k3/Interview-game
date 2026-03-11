import React from "react";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function QuizPage({
  loading,
  error,
  selectedCategory,
  questions = [],
  currentQuestionIndex = 0,
  selectedAnswers = {},
  score = 0,
  timeLeft = 300,
  isQuizActive = true,
  onGoHome,
  onSelectAnswer,
  onNextQuestion,
}) {
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
        <div className="text-white text-xl">Kérdések betöltése... ⏳</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-xl mb-4">⚠️ {error}</div>
          <button
            onClick={onGoHome}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
          >
            Vissza a főoldalra
          </button>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-xl mb-4">Nincsenek kérdések.</div>
          <button
            onClick={onGoHome}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
          >
            Vissza a főoldalra
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const hasAnswered = Boolean(selectedAnswers[currentQuestion.id]?.answerId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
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
              Kérdés {currentQuestionIndex + 1} / {questions.length}
            </p>
          </div>

          <div className="text-white text-right">
            <div className="text-xl font-bold">⏰ {formatTime(timeLeft)}</div>
            <div className="text-sm text-gray-300">Pontszám: {score}</div>
          </div>
        </div>

        {/* Progress */}
        <div className="w-full bg-gray-700 rounded-full h-2 mb-8">
          <div
            className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="bg-white rounded-xl p-8 mb-8 shadow-2xl">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6">
            {currentQuestion.question_text}
          </h3>

          <div className="space-y-4">
            {currentQuestion.answers.map((answer) => {
              const isSelected = selectedAnswers[currentQuestion.id]?.answerId === answer.id;

              let buttonClass =
                "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ";

              if (hasAnswered) {
                buttonClass += isSelected
                  ? "bg-blue-100 border-blue-500 text-blue-800"
                  : "bg-gray-100 border-gray-300 text-gray-600";
              } else {
                buttonClass += isSelected
                  ? "bg-blue-100 border-blue-500 text-blue-800"
                  : "bg-gray-50 border-gray-300 text-gray-800 hover:bg-gray-100 hover:border-gray-400";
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
                </button>
              );
            })}
          </div>
        </div>

        {/* Explanation + Next */}
        {hasAnswered && (
          <div className="bg-blue-50 rounded-xl p-6 shadow-lg">
            <h4 className="font-semibold text-blue-800 mb-3">📖 Magyarázat:</h4>
            <p className="text-blue-700 mb-4">{currentQuestion.explanation}</p>

            <button
              onClick={onNextQuestion}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 transition-all duration-300"
            >
              {currentQuestionIndex < questions.length - 1
                ? "Következő kérdés →"
                : "Eredmények megtekintése 🏁"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}