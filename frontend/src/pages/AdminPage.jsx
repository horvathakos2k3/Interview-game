import React, { useEffect, useState } from "react";
import { fetchQuestionsByCategory, deleteQuestionById } from "../services/adminApi.js";

export default function AdminPage({ currentUser, onBack, categories = [] }) {
    const [selectedCategory, setSelectedCategory] = useState("");
    const [questions, setQuestions] = useState([]);
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const [questionsError, setQuestionsError] = useState("");
    useEffect(() => {
      const loadQuestions = async () => {
        if (!selectedCategory) {
          setQuestions([]);
          setQuestionsError("");
          return;
        }

        try {
          setLoadingQuestions(true);
          setQuestionsError("");

          const result = await fetchQuestionsByCategory(selectedCategory, 50);
          const items = Array.isArray(result?.data?.items) ? result.data.items : [];

          setQuestions(items);
        } catch (error) {
          console.error("Kérdések betöltése sikertelen:", error);
          setQuestions([]);
          setQuestionsError("Nem sikerült betölteni a kérdéseket.");
        } finally {
          setLoadingQuestions(false);
        }
      };

      loadQuestions();
    }, [selectedCategory]);


    const handleDeleteQuestion = async (questionId) => {
      const confirmed = window.confirm("Biztosan törölni szeretnéd ezt a kérdést?");

      if (!confirmed) {
        return;
      }

      try {
        await deleteQuestionById(questionId);

        setQuestions((prev) => prev.filter((question) => question.id !== questionId));
      } catch (error) {
        console.error("Kérdés törlése sikertelen:", error);
        alert(error.message || "Nem sikerült törölni a kérdést.");
      }
    };
      return (
    <div className="min-h-screen bg-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-800">Admin Panel</h1>
            <p className="text-slate-600 mt-2">
              Kérdések és válaszok kezelése
            </p>
          </div>

          <button
            onClick={onBack}
            className="rounded-xl bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
          >
            ← Vissza
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-md">
          <p className="text-slate-700">
            Bejelentkezve mint:{" "}
            <span className="font-semibold">
              {currentUser?.fullName || "Ismeretlen felhasználó"}
            </span>
          </p>

          <p className="mt-3 text-slate-600">
            Itt fogjuk megjeleníteni az admin funkciókat.
          </p>
          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
                Kategória kiválasztása
            </label>

            <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-indigo-500"
            >
                <option value="">-- Válassz kategóriát --</option>

                {categories.map((category) => (
                <option key={category.name} value={category.name}>
                    {category.display_name}
                </option>
                ))}
        </select>
        </div>
        <div className="mt-8">
  <h2 className="mb-4 text-xl font-semibold text-slate-800">
    Kérdések a kiválasztott kategóriában
  </h2>

  {loadingQuestions && (
    <p className="text-slate-600">Kérdések betöltése...</p>
  )}

  {questionsError && (
    <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
      {questionsError}
    </div>
  )}

  {!loadingQuestions && !questionsError && selectedCategory && questions.length === 0 && (
    <p className="text-slate-600">Ebben a kategóriában nincs elérhető kérdés.</p>
  )}

  {!loadingQuestions && !questionsError && questions.length > 0 && (
    <div className="space-y-4">
      {questions.map((question, index) => (
        <div key={question.id} className="rounded-xl border border-slate-200 p-4">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-indigo-600">
              #{index + 1}
            </span>
            <span className="text-sm text-slate-500">
              Nehézség: {question.difficulty_level}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleDeleteQuestion(question.id)}
            className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
          >
            Törlés
          </button>
        </div>

          <h3 className="text-lg font-semibold text-slate-800">
            {question.question_text}
          </h3>

          <p className="mt-2 text-sm text-slate-600">
            {question.explanation}
          </p>
          {Array.isArray(question.answers) && question.answers.length > 0 && (
  <div className="mt-4">
    <p className="mb-2 text-sm font-semibold text-slate-700">
      Válaszlehetőségek:
    </p>

    <div className="space-y-2">
      {question.answers.map((answer) => (
        <div
          key={answer.id}
          className={`rounded-lg px-3 py-2 text-sm ${
            answer.is_correct
              ? "bg-green-100 text-green-800 border border-green-300"
              : "bg-slate-100 text-slate-700 border border-slate-200"
          }`}
        >
          <span className="font-medium mr-2">
            {answer.option_order}.
          </span>
          {answer.option_text}
          {answer.is_correct && (
            <span className="ml-2 font-semibold">(helyes)</span>
          )}
        </div>
      ))}
    </div>
  </div>
)}
        </div>
      ))}
    </div>
  )}
</div>
        </div>
      </div>
    </div>
  );
}