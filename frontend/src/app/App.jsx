import React, { useEffect, useState, useCallback } from "react";
import HomePage from "../pages/HomePage.jsx";
import QuizPage from "../pages/QuizPage.jsx";
import ResultsPage from "../pages/ResultsPage.jsx";
import { fetchCategories, fetchQuestions, submitQuiz } from "../services/quizApi.js";
import ProfilePage from "../pages/ProfilePage.jsx";
export default function App() {
  const [currentView, setCurrentView] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(0);

  const [finalScore, setFinalScore] = useState(0);
  const [finalPercentage, setFinalPercentage] = useState(0);

  const [timeLeft, setTimeLeft] = useState(300);
  const [isQuizActive, setIsQuizActive] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetchCategories();
      const list = Array.isArray(res?.data?.items) ? res.data.items : [];
      const withQuestions = list.filter((c) => Number(c.question_count) > 0);

      setCategories(withQuestions);
    } catch (e) {
      console.error(e);
      setError("Nem sikerült betölteni a kategóriákat. Ellenőrizd hogy a backend fut.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (!isQuizActive || currentView !== "quiz") return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsQuizActive(false);
          setCurrentView("results");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isQuizActive, currentView]);

  const startQuiz = async (category) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedCategory(category);

      const res = await fetchQuestions(category.name, 10);
      const fetchedQuestions = Array.isArray(res?.data?.items) ? res.data.items : [];

      if (fetchedQuestions.length === 0) {
        setError("Nincsenek elérhető kérdések ebben a kategóriában.");
        return;
      }

      setQuestions(fetchedQuestions);
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setScore(0);
      setFinalScore(0);
      setFinalPercentage(0);
      setTimeLeft(300);
      setIsQuizActive(true);
      setCurrentView("quiz");
    } catch (e) {
      console.error(e);
      setError(`Nem sikerült betölteni a kérdéseket a(z) ${category.name} kategóriából.`);
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (questionId, answerId) => {
    if (!isQuizActive) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: { answerId },
    }));
  };

  const nextQuestion = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setIsQuizActive(false);

      try {
        const result = await submitQuiz({
          categoryName: selectedCategory?.name,
          playerName: "Anonymous",
          totalQuestions: questions.length,
          timeSpent: 300 - timeLeft,
          sessionData: selectedAnswers,
        });

        setFinalScore(result?.data?.score || 0);
        setFinalPercentage(result?.data?.percentage || 0);
      } catch (e) {
        console.error("Quiz mentése sikertelen:", e);
      }

      setCurrentView("results");
    }
  };

  const goHome = () => {
    setCurrentView("home");
    setError(null);
    setIsQuizActive(false);
  };

  const resetQuiz = () => {
    setCurrentView("home");
    setSelectedCategory(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setFinalScore(0);
    setFinalPercentage(0);
    setTimeLeft(300);
    setIsQuizActive(false);
    setError(null);
  };

  if (currentView === "home") {
    return (
      <HomePage
        loading={loading}
        error={error}
        categories={categories}
        onRetry={loadCategories}
        onStartQuiz={startQuiz}
        onOpenProfile={() => setCurrentView("profile")}
      />
    );
  }

  if (currentView === "quiz") {
    return (
      <QuizPage
        loading={loading}
        error={error}
        selectedCategory={selectedCategory}
        questions={questions}
        currentQuestionIndex={currentQuestionIndex}
        selectedAnswers={selectedAnswers}
        score={score}
        timeLeft={timeLeft}
        isQuizActive={isQuizActive}
        onGoHome={goHome}
        onSelectAnswer={selectAnswer}
        onNextQuestion={nextQuestion}
      />
    );
  }

  if (currentView === "results") {
  return (
    <ResultsPage
      selectedCategory={selectedCategory}
      finalScore={finalScore}
      totalQuestions={questions.length}
      finalPercentage={finalPercentage}
      onReset={resetQuiz}
      onRetrySame={() => selectedCategory && startQuiz(selectedCategory)}
    />
  );
}

if (currentView === "profile") {
  return <ProfilePage onBack={() => setCurrentView("home")} />;
}


  return null;
}