import React, { useEffect, useState } from "react";
import {
  fetchQuestionsByCategory,
  deleteQuestionById,
  updateQuestionById,
  createQuestion,
  deleteCategory,
  updateCategoryById,
} from "../services/adminApi.js";
import PendingQuestionsList from "../components/PendingQuestionsList.jsx";
import FeedbackAdminList from "../components/FeedbackAdminList.jsx";
import CreateCategoryForm, {
  COLOR_OPTIONS,
  EMOJI_GROUPS,
} from "../components/CreateCategoryForm.jsx";

export default function AdminPage({ currentUser, onBack, categories = [], onCategoryCreated }) {
  const [activeTab, setActiveTab] = useState("questions");

  const [selectedCategory, setSelectedCategory] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState("");
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  const [editForm, setEditForm] = useState({
    questionText: "",
    explanation: "",
    difficultyLevel: 1,
    answers: [],
  });

  const [newQuestionForm, setNewQuestionForm] = useState({
    questionText: "",
    explanation: "",
    difficultyLevel: 1,
    answers: [
      { optionText: "", isCorrect: true },
      { optionText: "", isCorrect: false },
      { optionText: "", isCorrect: false },
      { optionText: "", isCorrect: false },
    ],
  });
  const [newQuestionError, setNewQuestionError] = useState("");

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
        console.error("Failed to load questions:", error);
        setQuestions([]);
        setQuestionsError("Failed to load questions.");
      } finally {
        setLoadingQuestions(false);
      }
    };

    loadQuestions();
  }, [selectedCategory]);

  const handleStartEdit = (question) => {
    setEditingQuestionId(question.id);
    setCatEditForm({
      questionText: question.question_text || "",
      explanation: question.explanation || "",
      difficultyLevel: question.difficulty_level || 1,
      answers: Array.isArray(question.answers)
        ? question.answers.map((answer) => ({
            id: answer.id,
            optionText: answer.option_text || "",
            isCorrect: Boolean(answer.is_correct),
            optionOrder: answer.option_order,
          }))
        : [],
    });
  };

  const [editingCatId, setEditingCatId] = useState(null);
  const [catEditForm, setCatEditForm] = useState({});
  const [catEditHoveredColor, setCatEditHoveredColor] = useState(null);

  const startEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatEditForm({
      displayName: cat.display_name || "",
      description: cat.description || "",
      icon: cat.icon || "",
      color: cat.color || "bg-gray-500",
    });
  };

  const cancelEditCategory = () => {
    setEditingCatId(null);
    setCatEditForm({});
    setCatEditHoveredColor(null);
  };

  const handleSaveCategory = async (catId) => {
    try {
      await updateCategoryById(catId, catEditForm);
      cancelEditCategory();
      if (onCategoryCreated) onCategoryCreated();
    } catch (error) {
      console.error("Failed to update category:", error);
      alert(error.message || "Failed to update the category.");
    }
  };

  const handleDeleteCategory = async (cat) => {
    const confirmed = window.confirm(
      `Delete category "${cat.display_name}"? It will be hidden from the app, but past quiz results are kept.`
    );
    if (!confirmed) return;

    try {
      await deleteCategory(cat.id);
      if (onCategoryCreated) onCategoryCreated(); 
    } catch (error) {
      console.error("Failed to delete category:", error);
      alert(error.message || "Failed to delete the category.");
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    const confirmed = window.confirm("Are you sure you want to delete this question?");
    if (!confirmed) return;

    try {
      await deleteQuestionById(questionId);
      setQuestions((prev) => prev.filter((question) => question.id !== questionId));
    } catch (error) {
      console.error("Failed to delete question:", error);
      alert(error.message || "Failed to delete the question.");
    }
  };

  const handleSaveQuestion = async (questionId) => {
    try {
      const result = await updateQuestionById(questionId, {
        questionText: editForm.questionText,
        difficultyLevel: editForm.difficultyLevel,
        explanation: editForm.explanation,
        answers: editForm.answers,
      });

      const updatedQuestion = result?.data;

      setQuestions((prev) =>
        prev.map((question) =>
          question.id === questionId
            ? {
                ...question,
                question_text: updatedQuestion.question_text,
                difficulty_level: updatedQuestion.difficulty_level,
                explanation: updatedQuestion.explanation,
                answers: editForm.answers.map((answer, index) => ({
                  id: answer.id || `temp-${index}`,
                  option_text: answer.optionText,
                  is_correct: answer.isCorrect,
                  option_order: answer.optionOrder || index + 1,
                })),
              }
            : question
        )
      );

      setEditingQuestionId(null);
    } catch (error) {
      console.error("Failed to save question:", error);
      alert(error.message || "Failed to save the question.");
    }
  };

  const handleCreateQuestion = async () => {
    try {
      setNewQuestionError("");

      if (!newQuestionForm.questionText.trim()) {
        setNewQuestionError("Question text is required.");
        return;
      }

      if (!newQuestionForm.explanation.trim()) {
        setNewQuestionError("Explanation is required.");
        return;
      }

      const hasEmptyAnswer = newQuestionForm.answers.some(
        (answer) => !answer.optionText.trim()
      );

      if (hasEmptyAnswer) {
        setNewQuestionError("All answer fields must be filled out.");
        return;
      }

      const result = await createQuestion({
        categoryName: selectedCategory,
        questionText: newQuestionForm.questionText,
        difficultyLevel: newQuestionForm.difficultyLevel,
        explanation: newQuestionForm.explanation,
        answers: newQuestionForm.answers,
      });

      const createdQuestion = result?.data;

      setQuestions((prev) => [
        {
          ...createdQuestion,
          answers: newQuestionForm.answers.map((answer, index) => ({
            id: `temp-${index}`,
            option_text: answer.optionText,
            is_correct: answer.isCorrect,
            option_order: index + 1,
          })),
        },
        ...prev,
      ]);

      setNewQuestionForm({
        questionText: "",
        explanation: "",
        difficultyLevel: 1,
        answers: [
          { optionText: "", isCorrect: true },
          { optionText: "", isCorrect: false },
          { optionText: "", isCorrect: false },
          { optionText: "", isCorrect: false },
        ],
      });
    } catch (error) {
      console.error("Failed to create question:", error);
      setNewQuestionError(error.message || "Failed to create the question.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-800">Admin Panel</h1>
            <p className="mt-2 text-slate-600">Manage questions and answers</p>
          </div>

          <button
            onClick={onBack}
            className="rounded-xl bg-slate-700 px-4 py-2 text-white hover:bg-slate-800"
          >
            ← Back
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-md">
          <p className="text-slate-700">
            Logged in as:{" "}
            <span className="font-semibold">
              {currentUser?.fullName || "Unknown user"}
            </span>
          </p>

          <div className="mt-6 flex gap-2 border-b border-slate-200">
            <button
              onClick={() => setActiveTab("questions")}
              className={`px-4 py-2 text-sm font-semibold transition ${
                activeTab === "questions"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Questions
            </button>
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-4 py-2 text-sm font-semibold transition ${
                activeTab === "pending"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Pending Suggestions
            </button>
            <button
              onClick={() => setActiveTab("feedback")}
              className={`px-4 py-2 text-sm font-semibold transition ${
                activeTab === "feedback"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Feedback
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`px-4 py-2 text-sm font-semibold transition ${
                activeTab === "categories"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              New Category
            </button>
          </div>

          {activeTab === "questions" && (
            <>
              <div className="mt-6">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category Selection
                </label>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-indigo-500"
                >
                  <option value="">-- Select a category --</option>
                  {categories.map((category) => (
                    <option key={category.name} value={category.name}>
                      {category.display_name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCategory && (
                <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h2 className="mb-4 text-xl font-semibold text-slate-800">
                    Add New Question
                  </h2>

                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Question text"
                      value={newQuestionForm.questionText}
                      onChange={(e) =>
                        setNewQuestionForm((prev) => ({
                          ...prev,
                          questionText: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
                    />

                    <textarea
                      placeholder="Explanation"
                      value={newQuestionForm.explanation}
                      onChange={(e) =>
                        setNewQuestionForm((prev) => ({
                          ...prev,
                          explanation: e.target.value,
                        }))
                      }
                      rows={3}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
                    />

                    <select
                      value={newQuestionForm.difficultyLevel}
                      onChange={(e) =>
                        setNewQuestionForm((prev) => ({
                          ...prev,
                          difficultyLevel: Number(e.target.value),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
                    >
                      <option value={1}>Difficulty: 1</option>
                      <option value={2}>Difficulty: 2</option>
                      <option value={3}>Difficulty: 3</option>
                      <option value={4}>Difficulty: 4</option>
                      <option value={5}>Difficulty: 5</option>
                    </select>

                    <div className="space-y-3">
                      {newQuestionForm.answers.map((answer, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="new-question-correct-answer"
                            checked={Boolean(answer.isCorrect)}
                            onChange={() =>
                              setNewQuestionForm((prev) => ({
                                ...prev,
                                answers: prev.answers.map((item, i) => ({
                                  ...item,
                                  isCorrect: i === index,
                                })),
                              }))
                            }
                          />
                          <input
                            type="text"
                            placeholder={`Answer ${index + 1}`}
                            value={answer.optionText}
                            onChange={(e) =>
                              setNewQuestionForm((prev) => ({
                                ...prev,
                                answers: prev.answers.map((item, i) =>
                                  i === index
                                    ? { ...item, optionText: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="w-full rounded-xl border border-slate-300 px-4 py-2 text-slate-800"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleCreateQuestion}
                      className="rounded-xl bg-green-600 px-5 py-3 text-white hover:bg-green-700"
                    >
                      Save New Question
                    </button>

                    {newQuestionError && (
                      <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
                        {newQuestionError}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-8">
                <h2 className="mb-4 text-xl font-semibold text-slate-800">
                  Questions in the Selected Category
                </h2>

                {loadingQuestions && (
                  <p className="text-slate-600">Loading questions...</p>
                )}

                {questionsError && (
                  <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
                    {questionsError}
                  </div>
                )}

                {!loadingQuestions &&
                  !questionsError &&
                  selectedCategory &&
                  questions.length === 0 && (
                    <p className="text-slate-600">
                      There are no available questions in this category.
                    </p>
                  )}

                {!loadingQuestions && !questionsError && questions.length > 0 && (
                  <div className="space-y-4">
                    {questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-indigo-600">
                              #{index + 1}
                            </span>

                            {editingQuestionId === question.id ? (
                              <select
                                value={editForm.difficultyLevel}
                                onChange={(e) =>
                                  setEditForm((prev) => ({
                                    ...prev,
                                    difficultyLevel: Number(e.target.value),
                                  }))
                                }
                                className="rounded-lg border border-slate-300 px-2 py-1 text-sm text-slate-700"
                              >
                                <option value={1}>Difficulty: 1</option>
                                <option value={2}>Difficulty: 2</option>
                                <option value={3}>Difficulty: 3</option>
                                <option value={4}>Difficulty: 4</option>
                                <option value={5}>Difficulty: 5</option>
                              </select>
                            ) : (
                              <span className="text-sm text-slate-500">
                                Difficulty: {question.difficulty_level}
                              </span>
                            )}
                          </div>

                          <div className="flex gap-2">
                            {editingQuestionId === question.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSaveQuestion(question.id)}
                                  className="rounded-lg bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                                >
                                  Save
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setEditingQuestionId(null)}
                                  className="rounded-lg bg-slate-500 px-3 py-1 text-sm text-white hover:bg-slate-600"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(question)}
                                className="rounded-lg bg-indigo-600 px-3 py-1 text-sm text-white hover:bg-indigo-700"
                              >
                                Edit
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(question.id)}
                              className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {editingQuestionId === question.id ? (
                          <input
                            type="text"
                            value={editForm.questionText}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                questionText: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-lg font-semibold text-slate-800"
                          />
                        ) : (
                          <h3 className="text-lg font-semibold text-slate-800">
                            {question.question_text}
                          </h3>
                        )}

                        {editingQuestionId === question.id ? (
                          <textarea
                            value={editForm.explanation}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                explanation: e.target.value,
                              }))
                            }
                            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
                            rows={3}
                          />
                        ) : (
                          <p className="mt-2 text-sm text-slate-600">
                            {question.explanation}
                          </p>
                        )}

                        {Array.isArray(question.answers) &&
                          question.answers.length > 0 && (
                            <div className="mt-4">
                              <p className="mb-2 text-sm font-semibold text-slate-700">
                                Answer Options:
                              </p>

                              <div className="space-y-2">
                                {(editingQuestionId === question.id
                                  ? editForm.answers
                                  : question.answers
                                ).map((answer, answerIndex) => (
                                  <div
                                    key={answer.id || answerIndex}
                                    className={`rounded-lg px-3 py-2 text-sm ${
                                      answer.isCorrect || answer.is_correct
                                        ? "border border-green-300 bg-green-100 text-green-800"
                                        : "border border-slate-200 bg-slate-100 text-slate-700"
                                    }`}
                                  >
                                    <span className="mr-2 font-medium">
                                      {answer.optionOrder || answer.option_order}.
                                    </span>

                                    {editingQuestionId === question.id ? (
                                      <div className="flex items-center gap-3">
                                        <input
                                          type="radio"
                                          name={`correct-answer-${question.id}`}
                                          checked={Boolean(answer.isCorrect)}
                                          onChange={() =>
                                            setEditForm((prev) => ({
                                              ...prev,
                                              answers: prev.answers.map(
                                                (item, index) => ({
                                                  ...item,
                                                  isCorrect: index === answerIndex,
                                                })
                                              ),
                                            }))
                                          }
                                        />
                                        <input
                                          type="text"
                                          value={answer.optionText}
                                          onChange={(e) =>
                                            setEditForm((prev) => ({
                                              ...prev,
                                              answers: prev.answers.map(
                                                (item, index) =>
                                                  index === answerIndex
                                                    ? {
                                                        ...item,
                                                        optionText: e.target.value,
                                                      }
                                                    : item
                                              ),
                                            }))
                                          }
                                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-800"
                                        />
                                      </div>
                                    ) : (
                                      <>
                                        {answer.option_text}
                                        {answer.is_correct && (
                                          <span className="ml-2 font-semibold">
                                            (correct)
                                          </span>
                                        )}
                                      </>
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
            </>
          )}

          {activeTab === "pending" && (
            <div className="mt-6">
              <h2 className="mb-4 text-xl font-semibold text-slate-800">
                Pending Suggestions
              </h2>
              <PendingQuestionsList />
            </div>
          )}

          {activeTab === "feedback" && (
            <div className="mt-6">
              <h2 className="mb-4 text-xl font-semibold text-slate-800">
                Feedback
              </h2>
              <FeedbackAdminList />
            </div>
          )}

          {activeTab === "categories" && (
            <div className="mt-6 space-y-8">
              <div>
                <h2 className="mb-4 text-xl font-semibold text-slate-800">
                  Existing Categories
                </h2>

                {categories.length === 0 ? (
                  <p className="text-slate-600">No categories yet.</p>
                ) : (
                  <div className="space-y-2">
                    {categories.map((cat) =>
                      editingCatId === cat.id ? (
                        /* ---- Edit mode ---- */
                        <div
                          key={cat.name}
                          className="rounded-xl border-2 border-indigo-300 bg-white p-4 space-y-4"
                        >
                          <div className="flex gap-3">
                            <div className="flex-1">
                              <label className="mb-1 block text-xs font-medium text-slate-600">
                                Display Name
                              </label>
                              <input
                                type="text"
                                value={catEditForm.displayName}
                                onChange={(e) =>
                                  setCatEditForm((f) => ({
                                    ...f,
                                    displayName: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800"
                              />
                            </div>
                            <div className="flex-1">
                              <label className="mb-1 block text-xs font-medium text-slate-600">
                                Description
                              </label>
                              <input
                                type="text"
                                value={catEditForm.description}
                                onChange={(e) =>
                                  setCatEditForm((f) => ({
                                    ...f,
                                    description: e.target.value,
                                  }))
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800"
                              />
                            </div>
                          </div>

                          {/* Icon picker */}
                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">
                              Icon{" "}
                              {catEditForm.icon && (
                                <span className="ml-1 text-lg">
                                  {catEditForm.icon}
                                </span>
                              )}
                            </label>
                            {EMOJI_GROUPS.map((group) => (
                              <div key={group.label} className="mb-2">
                                <p className="mb-1 text-xs text-slate-400 uppercase">
                                  {group.label}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {group.emojis.map((em) => (
                                    <button
                                      key={em}
                                      type="button"
                                      onClick={() =>
                                        setCatEditForm((f) => ({
                                          ...f,
                                          icon: em,
                                        }))
                                      }
                                      className={`flex h-8 w-8 items-center justify-center rounded text-sm hover:scale-110 hover:bg-slate-200 ${
                                        catEditForm.icon === em
                                          ? "bg-indigo-100 ring-2 ring-indigo-500"
                                          : "bg-white"
                                      }`}
                                    >
                                      {em}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Color picker */}
                          <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">
                              Color
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {COLOR_OPTIONS.map((c) => (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() =>
                                    setCatEditForm((f) => ({
                                      ...f,
                                      color: c.value,
                                    }))
                                  }
                                  onMouseEnter={() =>
                                    setCatEditHoveredColor(c.value)
                                  }
                                  onMouseLeave={() =>
                                    setCatEditHoveredColor(null)
                                  }
                                  className={`h-8 w-8 rounded-lg transition-all hover:scale-110 ${
                                    c.value
                                  } ${
                                    catEditForm.color === c.value
                                      ? "ring-2 ring-offset-2 ring-slate-800"
                                      : ""
                                  }`}
                                  title={`${c.label} (${c.hex})`}
                                />
                              ))}
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <div
                                className={`h-6 w-6 rounded ${
                                  (catEditHoveredColor || catEditForm.color) ??
                                  "bg-gray-500"
                                }`}
                              />
                              <span className="text-xs text-slate-500">
                                {(
                                  COLOR_OPTIONS.find(
                                    (c) =>
                                      c.value ===
                                      (catEditHoveredColor || catEditForm.color)
                                  ) || {}
                                ).label || "—"}{" "}
                                <span className="font-mono text-slate-400">
                                  {(
                                    COLOR_OPTIONS.find(
                                      (c) =>
                                        c.value ===
                                        (catEditHoveredColor || catEditForm.color)
                                    ) || {}
                                  ).hex || ""}
                                </span>
                              </span>
                            </div>
                          </div>

                          {/* Preview + actions */}
                          <div className="flex items-center justify-between">
                            <div
                              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-white ${catEditForm.color}`}
                            >
                              <span className="text-lg">
                                {catEditForm.icon || "?"}
                              </span>
                              <span className="font-semibold">
                                {catEditForm.displayName || "Preview"}
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={cancelEditCategory}
                                className="rounded-lg bg-slate-200 px-3 py-1 text-sm text-slate-700 hover:bg-slate-300"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveCategory(cat.id)}
                                className="rounded-lg bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* ---- View mode ---- */
                        <div
                          key={cat.name}
                          className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg ${
                                cat.color || "bg-gray-500"
                              }`}
                            >
                              {cat.icon}
                            </span>
                            <div>
                              <p className="font-medium text-slate-800">
                                {cat.display_name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {cat.description
                                  ? `${cat.description} · ${cat.question_count} questions`
                                  : `${cat.question_count} questions`}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEditCategory(cat)}
                              className="rounded-lg bg-indigo-600 px-3 py-1 text-sm text-white hover:bg-indigo-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

              <div>
                <h2 className="mb-4 text-xl font-semibold text-slate-800">
                  Create New Category
                </h2>
                <CreateCategoryForm onCategoryCreated={onCategoryCreated} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}