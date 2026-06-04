import React, { useState } from "react";
import { suggestQuestion } from "../services/pendingQuestionsApi.js";

const EMPTY_ANSWER = { optionText: "", isCorrect: false };

const initialState = {
  categoryId: "",
  questionText: "",
  difficultyLevel: 1,
  explanation: "",
  answers: [
    { ...EMPTY_ANSWER },
    { ...EMPTY_ANSWER },
    { ...EMPTY_ANSWER },
    { ...EMPTY_ANSWER },
  ],
};

export default function SuggestQuestionModal({
  isOpen,
  onClose,
  categories = [],
}) {
  const [formData, setFormData] = useState(initialState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setFormData(initialState);
    setError("");
    setIsSuccess(false);
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "difficultyLevel" ? Number(value) : value,
    }));
  };

  const handleAnswerTextChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) =>
        i === index ? { ...a, optionText: value } : a
      ),
    }));
  };

  const handleCorrectAnswerChange = (index) => {
    setFormData((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => ({
        ...a,
        isCorrect: i === index,
      })),
    }));
  };

  const validate = () => {
    if (!formData.categoryId) return "Válassz kategóriát";
    if (!formData.questionText.trim()) return "A kérdés szövege kötelező";
    if (!formData.explanation.trim()) return "A magyarázat kötelező";

    const emptyAnswerIndex = formData.answers.findIndex(
      (a) => !a.optionText.trim()
    );
    if (emptyAnswerIndex !== -1) {
      return `A ${emptyAnswerIndex + 1}. válasz nem lehet üres`;
    }

    const correctCount = formData.answers.filter((a) => a.isCorrect).length;
    if (correctCount !== 1) {
      return "Pontosan egy helyes választ kell kijelölni";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const payload = {
        categoryId: formData.categoryId,
        questionText: formData.questionText.trim(),
        difficultyLevel: formData.difficultyLevel,
        explanation: formData.explanation.trim(),
        answers: formData.answers.map((a, index) => ({
          optionText: a.optionText.trim(),
          isCorrect: a.isCorrect,
          optionOrder: index + 1,
        })),
      };

      await suggestQuestion(payload);
      setIsSuccess(true);
    } catch (err) {
      console.error("Javaslat beküldési hiba:", err);
      setError(err.message || "Hiba történt a beküldés során");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success view
  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <div className="text-center">
            <div className="mb-4 text-5xl">✅</div>
            <h2 className="mb-2 text-2xl font-bold text-slate-800">
              Köszönjük a javaslatod!
            </h2>
            <p className="mb-6 text-slate-600">
              Az admin meg fogja nézni, és értesítést kapsz az elfogadásról
              vagy elutasításról.
            </p>
            <button
              onClick={resetAndClose}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Bezárás
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Form view
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">
            Új kérdés javaslása
          </h2>
          <button
            onClick={resetAndClose}
            className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Kategória
            </label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            >
              <option value="">-- Válassz kategóriát --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.display_name || cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Kérdés szövege
            </label>
            <textarea
              name="questionText"
              value={formData.questionText}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Pl. Mi a polimorfizmus az OOP-ben?"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Nehézségi szint
            </label>
            <select
              name="difficultyLevel"
              value={formData.difficultyLevel}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            >
              <option value={1}>1 - Könnyű</option>
              <option value={2}>2 - Közepes</option>
              <option value={3}>3 - Nehéz</option>
              <option value={4}>4 - Expert</option>
              <option value={5}>5 - Extrém</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Válaszlehetőségek (jelöld meg a helyes választ)
            </label>
            <div className="space-y-2">
              {formData.answers.map((answer, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={answer.isCorrect}
                    onChange={() => handleCorrectAnswerChange(index)}
                    className="h-5 w-5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={answer.optionText}
                    onChange={(e) =>
                      handleAnswerTextChange(index, e.target.value)
                    }
                    placeholder={`${index + 1}. válasz`}
                    className="flex-1 rounded-xl border px-4 py-2"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Magyarázat
            </label>
            <textarea
              name="explanation"
              value={formData.explanation}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Miért ez a helyes válasz? Miért nem a többi?"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              disabled={isSubmitting}
            >
              Mégse
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Küldés..." : "Beküldés"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}