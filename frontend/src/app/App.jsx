import React, { useEffect, useState, useCallback } from "react";
import HomePage from "../pages/HomePage.jsx";
import QuizPage from "../pages/QuizPage.jsx";
import ResultsPage from "../pages/ResultsPage.jsx";
import ProfilePage from "../pages/ProfilePage.jsx";
import AuthModal from "../components/AuthModal.jsx";
import { fetchCategories, fetchQuestions, submitQuiz } from "../services/quizApi.js";
import { registerUser, loginUser } from "../services/authApi.js";
import AdminPage from "../pages/AdminPage.jsx";
export default function App() {
  const [currentView, setCurrentView] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);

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

  const resetQuizState = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setFinalScore(0);
    setFinalPercentage(0);
    setTimeLeft(300);
    setIsQuizActive(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setCurrentView("home");
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    const savedToken = localStorage.getItem("token");

    if (!savedUser || !savedToken) {
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      return;
    }

    try {
      setCurrentUser(JSON.parse(savedUser));
    } catch (error) {
      console.error("Hibás user adat a localStorage-ben:", error);
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
    }
  }, []);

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

      resetQuizState();
      setQuestions(fetchedQuestions);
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
          playerName: currentUser?.fullName || "Anonymous",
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
    resetQuizState();
    setError(null);
  };

  let content = null;

  if (currentView === "home") {
    content = (
      <HomePage
        loading={loading}
        error={error}
        categories={categories}
        onRetry={loadCategories}
        onStartQuiz={startQuiz}
        onOpenProfile={() => setCurrentView("profile")}
        onOpenAuth={() => {
          setAuthMode("login");
          setIsAuthModalOpen(true);
        }}
        onOpenAdmin={() => setCurrentView("admin")}
        currentUser={currentUser}
      />
    );
  }

  if (currentView === "quiz") {
    content = (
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
    content = (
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
    content = (
      <ProfilePage
        onBack={() => setCurrentView("home")}
        onLogout={handleLogout}
        currentUser={currentUser}
      />
    );
  }

    if (currentView === "admin") {
      content = (
        <AdminPage
          currentUser={currentUser}
          categories={categories}
          onBack={() => setCurrentView("home")}
    />
  );
}

  return (
    <>
      {content}

      <AuthModal
        isOpen={isAuthModalOpen}
        mode={authMode}
        onClose={() => setIsAuthModalOpen(false)}
        onSwitchMode={() =>
          setAuthMode((prev) => (prev === "login" ? "register" : "login"))
        }
        onSubmit={async (data, mode) => {
          try {
          if (mode === "register") {
            const result = await registerUser({
              email: data.email,
              password: data.password,
              fullName: data.fullName,
            });

            const token = result?.data?.token;
            const user = result?.data?.user;

            const userData = {
              id: user?.id,
              fullName: user?.username,
              email: user?.email,
              role: user?.role,
            };

            if (token) {
              localStorage.setItem("token", token);
            }

            setCurrentUser(userData);
            localStorage.setItem("currentUser", JSON.stringify(userData));
        } else {
            const result = await loginUser({
              email: data.email,
              password: data.password,
            });

            const token = result?.data?.token;
            const user = result?.data?.user;

            const userData = {
              id: user?.id,
              fullName: user?.username,
              email: user?.email,
              role: user?.role,
            };

            if (token) {
              localStorage.setItem("token", token);
            }

            setCurrentUser(userData);
            localStorage.setItem("currentUser", JSON.stringify(userData));
          }

            setIsAuthModalOpen(false);
          } catch (error) {
            console.error("Auth hiba:", error);
            alert(error.message || "Hiba történt a bejelentkezés során");
          }
        }}
      />
    </>
  );
}