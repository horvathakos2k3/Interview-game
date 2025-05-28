import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, RotateCcw, ArrowRight } from 'lucide-react';

function App() {
  // Állapotok kezelése
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 perc másodpercben
  const [isFinished, setIsFinished] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Kategóriák definíciója
  const categories = {
    oop: {
      name: "Objektumorientált Programozás",
      icon: "🧩",
      color: "bg-blue-500"
    },
    java: {
      name: "Java",
      icon: "☕",
      color: "bg-orange-500"
    },
    database: {
      name: "Adatbázis",
      icon: "🗃️",
      color: "bg-green-500"
    },
    algorithms: {
      name: "Algoritmusok",
      icon: "⚡",
      color: "bg-purple-500"
    },
    web: {
      name: "Webfejlesztés",
      icon: "🌐",
      color: "bg-cyan-500"
    }
  };

  // Kérdések adatbázisa (később ezt külső fájlba/adatbázisba tesszük)
  const questions = {
    oop: [
      {
        question: "Mi az öröklődés (inheritance) az OOP-ban?",
        options: [
          "Egy osztály átveszi egy másik osztály tulajdonságait és metódusait",
          "Egy objektum létrehozása egy osztályból",
          "Több objektum ugyanazon metódus hívása",
          "Adatok elrejtése a külvilág elől"
        ],
        correct: 0,
        explanation: "Az öröklődés lehetővé teszi, hogy egy gyerek osztály átvegye a szülő osztály tulajdonságait és metódusait, így kódújrafelhasználást és hierarchikus kapcsolatokat tesz lehetővé."
      },
      {
        question: "Mit jelent a polimorfizmus?",
        options: [
          "Több konstruktor használata egy osztályban",
          "Ugyanazon metódusnév különböző implementációi",
          "Adatok elrejtése más osztályok elől",
          "Objektumok összekapcsolása"
        ],
        correct: 1,
        explanation: "A polimorfizmus azt jelenti, hogy ugyanazon interfész vagy metódusnév mögött különböző implementációk lehetnek, növelve a kód rugalmasságát."
      }
    ],
    java: [
      {
        question: "Mi a különbség a == és az equals() között Javában?",
        options: [
          "Nincs különbség",
          "A == referenciákat, az equals() értékeket hasonlít",
          "A == gyorsabb, az equals() pontosabb",
          "A == csak számokhoz használható"
        ],
        correct: 1,
        explanation: "A == operátor referenciákat hasonlít össze, míg az equals() metódus az objektumok tartalmát hasonlítja."
      }
    ],
    database: [
      {
        question: "Mi a különbség a INNER JOIN és LEFT JOIN között?",
        options: [
          "Nincs különbség",
          "INNER JOIN csak közös rekordokat ad vissza, LEFT JOIN az összeset a bal táblából",
          "LEFT JOIN gyorsabb",
          "INNER JOIN csak számokkal működik"
        ],
        correct: 1,
        explanation: "Az INNER JOIN csak egyező rekordokat ad vissza, a LEFT JOIN az összes rekordot a bal táblából és NULL értékekkel tölti fel a hiányzó adatokat."
      }
    ],
    algorithms: [
      {
        question: "Mi a Big O jelölés célja?",
        options: [
          "Algoritmusok sebességének mérése másodpercben",
          "Algoritmusok időbeli és térbeli komplexitásának leírása",
          "Hibák számának meghatározása",
          "Kód hosszának mérése"
        ],
        correct: 1,
        explanation: "A Big O jelölés az algoritmusok időbeli és térbeli komplexitását írja le a bemenet növekedésének függvényében."
      }
    ],
    web: [
      {
        question: "Mi a különbség a GET és POST HTTP metódusok között?",
        options: [
          "GET gyorsabb mint POST",
          "GET adatlekérésre, POST adatküldésre használatos",
          "POST csak képeket küld",
          "Nincs különbség köztük"
        ],
        correct: 1,
        explanation: "A GET idempotens adatlekérésre szolgál, a POST adatmódosításra/küldésre használatos és nem idempotens."
      }
    ]
  };

  // Időzítő kezelése
  useEffect(() => {
    if (gameStarted && !isFinished && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isFinished) {
      finishQuiz();
    }
  }, [timeLeft, gameStarted, isFinished]);

  // Segédfüggvények
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startQuiz = (category) => {
    setSelectedCategory(category);
    setGameStarted(true);
    setCurrentQuestion(0);
    setAnswers([]);
    setTimeLeft(600);
    setIsFinished(false);
  };

  const selectAnswer = (answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < questions[selectedCategory].length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setIsFinished(true);
  };

  const resetQuiz = () => {
    setSelectedCategory(null);
    setGameStarted(false);
    setCurrentQuestion(0);
    setAnswers([]);
    setTimeLeft(600);
    setIsFinished(false);
  };

  const calculateScore = () => {
    return answers.reduce((score, answer, index) => {
      return score + (answer === questions[selectedCategory][index].correct ? 1 : 0);
    }, 0);
  };

  // Kategória választás képernyő
  if (!gameStarted) {
    return (
      <div className="min-h-screen gradient-bg p-4 sm:p-6">
        <div className="max-w-4xl mx-auto fade-in">
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="responsive-title font-bold text-white mb-4 text-shadow">
              🎯 IT Interjú Gyakorló
            </h1>
            <p className="responsive-text text-gray-200 px-4">
              Válassz egy kategóriát és teszteld a tudásod! 10 perc áll rendelkezésedre.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Object.entries(categories).map(([key, category]) => (
              <div
                key={key}
                onClick={() => startQuiz(key)}
                className="glass-effect rounded-xl p-4 sm:p-8 cursor-pointer transform hover:scale-105 transition-all duration-300 hover:bg-white/20 active:scale-95 touchable"
              >
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl mb-4">{category.icon}</div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                    {category.name}
                  </h3>
                  <p className="text-gray-300 text-sm">
                    {questions[key]?.length || 0} kérdés
                  </p>
                  <div className="mt-4">
                    <span className="inline-block bg-white/20 text-white px-4 py-2 rounded-lg text-sm">
                      Kezdés →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Eredmények képernyő
  if (isFinished) {
    const score = calculateScore();
    const totalQuestions = questions[selectedCategory].length;
    const percentage = Math.round((score / totalQuestions) * 100);
    
    return (
      <div className="min-h-screen gradient-bg p-4 sm:p-6">
        <div className="max-w-4xl mx-auto fade-in">
          <div className="glass-effect rounded-xl p-4 sm:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
                🎉 Kvíz Befejezve!
              </h2>
              <div className="text-4xl sm:text-6xl font-bold text-white mb-2">
                {score}/{totalQuestions}
              </div>
              <div className="text-xl sm:text-2xl text-gray-200">
                {percentage}% - {percentage >= 80 ? 'Kiváló!' : percentage >= 60 ? 'Jó!' : 'Gyakorolj még!'}
              </div>
            </div>

            <div className="text-center mt-6 sm:mt-8">
              <button
                onClick={resetQuiz}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 sm:px-8 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center gap-2 mx-auto text-sm sm:text-base hover-lift"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                Új Kvíz Indítása
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Kvíz képernyő
  const currentQ = questions[selectedCategory][currentQuestion];
  const progress = ((currentQuestion + 1) / questions[selectedCategory].length) * 100;

  return (
    <div className="min-h-screen gradient-bg p-4 sm:p-6">
      <div className="max-w-3xl mx-auto fade-in">
        {/* Header */}
        <div className="glass-effect rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3 sm:gap-0">
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl">{categories[selectedCategory].icon}</span>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {categories[selectedCategory].name}
              </h2>
            </div>
            
            <div className="flex items-center gap-2 text-white">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-mono text-base sm:text-lg">
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          <div className="text-right">
            <span className="text-gray-300 text-sm">
              {currentQuestion + 1} / {questions[selectedCategory].length}
            </span>
          </div>
        </div>

        {/* Kérdés */}
        <div className="glass-effect rounded-xl p-4 sm:p-8">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6 sm:mb-8 leading-relaxed px-2 sm:px-0">
            {currentQ.question}
          </h3>
          
          <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => selectAnswer(index)}
                className={`w-full text-left p-3 sm:p-4 rounded-lg border-2 transition-all duration-300 ${
                  answers[currentQuestion] === index
                    ? 'border-blue-400 bg-blue-500/20 text-white'
                    : 'border-white/20 bg-white/5 text-gray-200 hover:border-white/40 hover:bg-white/10 active:bg-white/15'
                } touchable`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestion] === index
                      ? 'border-blue-400 bg-blue-500'
                      : 'border-gray-400'
                  }`}>
                    {answers[currentQuestion] === index && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                  <span className="text-base sm:text-lg">{option}</span>
                </div>
              </button>
            ))}
          </div>
          
          <div className="flex justify-center sm:justify-end">
            <button
              onClick={nextQuestion}
              disabled={answers[currentQuestion] === undefined}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base hover-lift touchable"
            >
              {currentQuestion === questions[selectedCategory].length - 1 ? 'Befejezés' : 'Következő'}
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;