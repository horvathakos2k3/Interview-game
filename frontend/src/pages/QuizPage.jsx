import React from "react";
import QuizHeader from "../components/QuizHeader.jsx";
import ProgressBar from "../components/ProgressBar.jsx";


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
      <QuizHeader
        selectedCategory={selectedCategory}
        currentQuestionIndex={currentQuestionIndex}
        totalQuestions={questions.length}
        timeLeft={timeLeft}
        score={score}
        onGoHome={onGoHome}
      />

        {/* Progress */}
        <ProgressBar
          currentQuestionIndex={currentQuestionIndex}
          totalQuestions={questions.length}
        />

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