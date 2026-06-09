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
    if (!formData.categoryId) return "Select a category";
    if (!formData.questionText.trim()) return "Question text is required";
    if (!formData.explanation.trim()) return "Explanation is required";

    const emptyAnswerIndex = formData.answers.findIndex(
      (a) => !a.optionText.trim()
    );
    if (emptyAnswerIndex !== -1) {
      return `Answer ${emptyAnswerIndex + 1} cannot be empty`;
    }

    const correctCount = formData.answers.filter((a) => a.isCorrect).length;
    if (correctCount !== 1) {
      return "Exactly one correct answer must be selected";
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
      console.error("Failed to submit suggestion:", err);
      setError(err.message || "An error occurred while submitting the suggestion");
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
              Thank you for your suggestion!
            </h2>
            <p className="mb-6 text-slate-600">
              The admin will review it, and you will be notified about the decision.
            </p>
            <button
              onClick={resetAndClose}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Close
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
            Suggest a New Question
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
              Category
            </label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            >
              <option value="">-- Select a category --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.display_name || cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Question Text
            </label>
            <textarea
              name="questionText"
              value={formData.questionText}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border px-4 py-3"
              placeholder="E.g., What is polymorphism in OOP?"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Difficulty Level
            </label>
            <select
              name="difficultyLevel"
              value={formData.difficultyLevel}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            >
              <option value={1}>1 - Easy</option>
              <option value={2}>2 - Medium</option>
              <option value={3}>3 - Hard</option>
              <option value={4}>4 - Expert</option>
              <option value={5}>5 - Extreme</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Answer Options (mark the correct answer)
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
                    placeholder={`${index + 1}. answer`}
                    className="flex-1 rounded-xl border px-4 py-2"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Explanation
            </label>
            <textarea
              name="explanation"
              value={formData.explanation}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Why is this the correct answer? Why not the others?"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}