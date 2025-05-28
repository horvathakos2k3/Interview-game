import React, { useState, useEffect } from 'react';
import './index.css';

// API base URL
const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch categories from API on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Timer effect
  useEffect(() => {
    let timer;
    if (isQuizActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsQuizActive(false);
            setCurrentView('results');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isQuizActive, timeLeft]);

  // Fetch categories from backend API
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/categories`);
      const data = await response.json();
      
      if (data.success) {
        // Filter categories that have questions
        const categoriesWithQuestions = data.data.filter(cat => cat.question_count > 0);
        setCategories(categoriesWithQuestions);
      } else {
        throw new Error(data.message || 'Failed to fetch categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Nem sikerült betölteni a kategóriákat. Ellenőrizd hogy a backend fut.');
      
      // Fallback to original hardcoded categories if API fails
      setCategories([
        { name: 'oop', display_name: 'Objektumorientált Programozás', icon: '🧩', color: 'bg-blue-500', question_count: 3 },
        { name: 'java', display_name: 'Java', icon: '☕', color: 'bg-orange-500', question_count: 1 },
        { name: 'database', display_name: 'Adatbázis', icon: '🗃️', color: 'bg-green-500', question_count: 0 },
        { name: 'algorithms', display_name: 'Algoritmusok', icon: '⚡', color: 'bg-purple-500', question_count: 0 },
        { name: 'web', display_name: 'Webfejlesztés', icon: '🌐', color: 'bg-cyan-500', question_count: 0 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch questions for selected category
  const fetchQuestions = async (categoryName, limit = 10) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/categories/${categoryName}/questions?limit=${limit}&random=true`);
      const data = await response.json();
      
      if (data.success) {
        setQuestions(data.data);
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to fetch questions');
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError(`Nem sikerült betölteni a kérdéseket a(z) ${categoryName} kategóriából.`);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startQuiz = async (category) => {
    setSelectedCategory(category);
    setLoading(true);
    
    // Fetch questions from API
    const fetchedQuestions = await fetchQuestions(category.name, 10);
    
    if (fetchedQuestions.length > 0) {
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setScore(0);
      setTimeLeft(300);
      setIsQuizActive(true);
      setCurrentView('quiz');
    } else {
      setError('Nincsenek elérhető kérdések ebben a kategóriában.');
    }
  };

  const selectAnswer = (questionId, answerId, isCorrect) => {
    if (!isQuizActive) return;
    
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: { answerId, isCorrect }
    }));
  };

  const nextQuestion = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const answer = selectedAnswers[currentQuestion.id];
    
    if (answer && answer.isCorrect) {
      setScore(prev => prev + 1);
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsQuizActive(false);
      setCurrentView('results');
    }
  };

  const resetQuiz = () => {
    setCurrentView('home');
    setSelectedCategory(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setTimeLeft(300);
    setIsQuizActive(false);
    setError(null);
  };

  const goHome = () => {
    setCurrentView('home');
    setError(null);
  };

  const renderHome = () => (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            IT Interjú Gyakorló 🚀
          </h1>
          <p className="text-xl text-gray-300">
            Készülj fel az IT interjúkra interaktív kvízekkel
          </p>
          {error && (
            <div className="mt-4 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-red-200">
              ⚠️ {error}
              <button 
                onClick={fetchCategories}
                className="ml-4 px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
              >
                Újrapróbálás
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center">
            <div className="text-white text-xl">Kategóriák betöltése... ⏳</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {categories.map((category) => (
              <div
                key={category.name}
                onClick={() => category.question_count > 0 ? startQuiz(category) : null}
                className={`${category.color} rounded-xl p-6 text-white cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  category.question_count === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <div className="text-center">
                  <div className="text-4xl mb-4">{category.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{category.display_name}</h3>
                  <p className="text-sm opacity-90 mb-3">
                    {category.description || 'Kattints a kvíz indításához'}
                  </p>
                  <div className="text-sm font-medium">
                    📊 {category.question_count} kérdés
                  </div>
                  {category.question_count === 0 && (
                    <div className="text-xs text-red-200 mt-2">
                      Még nem elérhető
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <p className="text-gray-400">
            💡 Válassz egy kategóriát és teszteld a tudásod!
          </p>
        </div>
      </div>
    </div>
  );

  const renderQuiz = () => {
    if (!questions.length) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="text-xl mb-4">Kérdések betöltése... ⏳</div>
            <button 
              onClick={goHome}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
            >
              Vissza a főoldalra
            </button>
          </div>
        </div>
      );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const hasAnswered = selectedAnswers[currentQuestion.id];

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <button
              onClick={goHome}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              🏠 Főoldal
            </button>
            <div className="text-white text-center">
              <h2 className="text-2xl font-bold">{selectedCategory?.display_name}</h2>
              <p className="text-gray-300">Kérdés {currentQuestionIndex + 1} / {questions.length}</p>
            </div>
            <div className="text-white text-right">
              <div className="text-xl font-bold">⏰ {formatTime(timeLeft)}</div>
              <div className="text-sm text-gray-300">Pontszám: {score}</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2 mb-8">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          {/* Question */}
          <div className="bg-white rounded-xl p-8 mb-8 shadow-2xl">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">
              {currentQuestion.question_text}
            </h3>
            
            <div className="space-y-4">
              {currentQuestion.answers.map((answer) => {
                const isSelected = selectedAnswers[currentQuestion.id]?.answerId === answer.id;
                const showResult = hasAnswered;
                const isCorrect = answer.is_correct;
                
                let buttonClass = "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ";
                
                if (showResult) {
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
                    buttonClass += "bg-gray-50 border-gray-300 text-gray-800 hover:bg-gray-100 hover:border-gray-400";
                  }
                }

                return (
                  <button
                    key={answer.id}
                    onClick={() => selectAnswer(currentQuestion.id, answer.id, answer.is_correct)}
                    disabled={hasAnswered}
                    className={buttonClass}
                  >
                    <span className="font-medium">{String.fromCharCode(65 + answer.option_order - 1)})</span> {answer.option_text}
                    {showResult && isCorrect && <span className="float-right text-green-600">✓</span>}
                    {showResult && isSelected && !isCorrect && <span className="float-right text-red-600">✗</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explanation and Next Button */}
          {hasAnswered && (
            <div className="bg-blue-50 rounded-xl p-6 shadow-lg">
              <h4 className="font-semibold text-blue-800 mb-3">📖 Magyarázat:</h4>
              <p className="text-blue-700 mb-4">{currentQuestion.explanation}</p>
              
              <button
                onClick={nextQuestion}
                className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-blue-700 transition-all duration-300"
              >
                {currentQuestionIndex < questions.length - 1 ? 'Következő kérdés →' : 'Eredmények megtekintése 🏁'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderResults = () => {
    const percentage = Math.round((score / questions.length) * 100);
    const timeUsed = 300 - timeLeft;
    
    let resultMessage = '';
    let resultColor = '';
    
    if (percentage >= 80) {
      resultMessage = '🏆 Kiváló! Nagyszerű teljesítmény!';
      resultColor = 'text-green-400';
    } else if (percentage >= 60) {
      resultMessage = '👍 Jó munka! Szép eredmény!';
      resultColor = 'text-blue-400';
    } else if (percentage >= 40) {
      resultMessage = '📚 Még van mit tanulni, de jó úton jársz!';
      resultColor = 'text-yellow-400';
    } else {
      resultMessage = '💪 Ne add fel! Gyakorlással minden megy!';
      resultColor = 'text-red-400';
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto bg-white rounded-xl p-8 shadow-2xl text-center">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              🎯 Kvíz Eredmények
            </h2>
            
            <div className="mb-8">
              <div className="text-6xl font-bold text-indigo-600 mb-2">
                {percentage}%
              </div>
              <p className={`text-xl font-semibold ${resultColor}`}>
                {resultMessage}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">{score}</div>
                <div className="text-gray-600">Helyes válaszok</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">{questions.length}</div>
                <div className="text-gray-600">Összes kérdés</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">{formatTime(timeUsed)}</div>
                <div className="text-gray-600">Eltelt idő</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-800">{selectedCategory?.display_name}</div>
                <div className="text-gray-600">Kategória</div>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={resetQuiz}
                className="w-full px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300"
              >
                🔄 Új kvíz indítása
              </button>
              
              <button
                onClick={() => startQuiz(selectedCategory)}
                className="w-full px-8 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-teal-700 transition-all duration-300"
              >
                🎯 Újra próbálom ugyanezt
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (currentView === 'home') return renderHome();
  if (currentView === 'quiz') return renderQuiz();
  if (currentView === 'results') return renderResults();

  return null;
}

export default App;