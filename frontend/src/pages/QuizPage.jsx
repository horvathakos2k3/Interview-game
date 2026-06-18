import React from "react";
import QuizHeader from "../components/QuizHeader.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import QuestionExplanation from "../components/QuestionExplanation.jsx";
import AiExplanation from "../components/AiExplanation.jsx";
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
        <div className="text-white text-xl">Loading questions... ⏳</div>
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
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-xl mb-4">No questions.</div>
          <button
            onClick={onGoHome}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

const currentQuestion = questions[currentQuestionIndex];
  const reveal = selectedAnswers[currentQuestion.id];
  const hasAnswered = Boolean(reveal?.answerId);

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

      <QuestionCard
      currentQuestion={currentQuestion}
      selectedAnswers={selectedAnswers}
      isQuizActive={isQuizActive}
      onSelectAnswer={onSelectAnswer}
     />



        {/* Explanation + Next */}
{hasAnswered && (
          <>
<AiExplanation
              question={currentQuestion}
              userAnswerId={reveal?.answerId}
              correctAnswerId={reveal?.correctAnswerId}
            />

            <QuestionExplanation
              explanation={reveal?.explanation}
              isLastQuestion={currentQuestionIndex === questions.length - 1}
              onNextQuestion={onNextQuestion}
            />
          </>
        )}
      </div>
    </div>
  );
}