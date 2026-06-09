import React, { useEffect, useState } from "react";
import {
  fetchPendingQuestions,
  fetchPendingQuestionById,
  updatePendingQuestion,
  approvePendingQuestion,
  rejectPendingQuestion,
} from "../services/pendingQuestionsApi.js";

export default function PendingQuestionsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedId, setSelectedId] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [editForm, setEditForm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadList = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await fetchPendingQuestions();
      setItems(Array.isArray(result?.data?.items) ? result.data.items : []);
    } catch (err) {
      console.error("Failed to load pending list:", err);
      setError(err.message || "Failed to load the list");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleOpenDetail = async (id) => {
    setSelectedId(id);
    setSelectedDetail(null);
    setEditForm(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const result = await fetchPendingQuestionById(id);
      const detail = result?.data;
      setSelectedDetail(detail);
      setEditForm({
        questionText: detail.question_text || "",
        difficultyLevel: detail.difficulty_level || 1,
        explanation: detail.explanation || "",
        answers: (detail.answers || []).map((a) => ({
          optionText: a.option_text || "",
          isCorrect: Boolean(a.is_correct),
          optionOrder: a.option_order,
        })),
      });
    } catch (err) {
      console.error("Failed to load pending details:", err);
      setDetailError(err.message || "Failed to load the details");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBackToList = () => {
    setSelectedId(null);
    setSelectedDetail(null);
    setEditForm(null);
    setDetailError("");
  };

  const handleAnswerTextChange = (index, value) => {
    setEditForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) =>
        i === index ? { ...a, optionText: value } : a
      ),
    }));
  };

  const handleCorrectAnswerChange = (index) => {
    setEditForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => ({
        ...a,
        isCorrect: i === index,
      })),
    }));
  };

  const validateEditForm = () => {
    if (!editForm.questionText.trim()) return "Question text is required";
    if (!editForm.explanation.trim()) return "Explanation is required";

    const emptyIndex = editForm.answers.findIndex(
      (a) => !a.optionText.trim()
    );
    if (emptyIndex !== -1) {
      return `Answer ${emptyIndex + 1} cannot be empty`;
    }

    const correctCount = editForm.answers.filter((a) => a.isCorrect).length;
    if (correctCount !== 1) return "Exactly one correct answer must be selected";

    return null;
  };

  const handleSaveEdit = async () => {
    const validationError = validateEditForm();
    if (validationError) {
      setDetailError(validationError);
      return;
    }

    setActionLoading(true);
    setDetailError("");

    try {
      const payload = {
        questionText: editForm.questionText.trim(),
        difficultyLevel: editForm.difficultyLevel,
        explanation: editForm.explanation.trim(),
        answers: editForm.answers.map((a, i) => ({
          optionText: a.optionText.trim(),
          isCorrect: a.isCorrect,
          optionOrder: i + 1,
        })),
      };

      await updatePendingQuestion(selectedId, payload);
      alert("Changes saved");
    } catch (err) {
      console.error("Failed to save:", err);
      setDetailError(err.message || "Failed to save");
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this question? It will be added to the main questions."
    );
    if (!confirmed) return;

    setActionLoading(true);
    setDetailError("");

    try {
      await approvePendingQuestion(selectedId);
      alert("The question has been approved and added to the main questions.");
      setItems((prev) => prev.filter((item) => item.id !== selectedId));
      handleBackToList();
    } catch (err) {
      console.error("Approve error:", err);
      setDetailError(err.message || "Failed to approve");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt(
      "Enter the reason for rejection (it will be sent to the user):"
    );
    if (reason === null) return; 

    const trimmed = reason.trim();
    if (!trimmed) {
      alert("You must provide a reason for rejection.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to reject this question? It will be removed from the system."
    );
    if (!confirmed) return;

    setActionLoading(true);
    setDetailError("");

    try {
      await rejectPendingQuestion(selectedId, trimmed);
      alert("The question has been rejected.");
      setItems((prev) => prev.filter((item) => item.id !== selectedId));
      handleBackToList();
    } catch (err) {
      console.error("Reject error:", err);
      setDetailError(err.message || "Failed to reject");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading pending questions...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
        {error}
      </div>
    );
  }

  if (selectedId) {
    return (
      <div>
        <button
          onClick={handleBackToList}
          className="mb-4 rounded-lg bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-800"
        >
          ← Back to the list
        </button>

        {detailLoading && <p className="text-slate-600">Loading...</p>}

        {detailError && (
          <div className="mb-4 rounded-xl bg-red-100 px-4 py-3 text-red-700">
            {detailError}
          </div>
        )}

        {selectedDetail && editForm && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="rounded-lg bg-white p-3 text-sm text-slate-600">
              <div>
                <strong>Submitted by:</strong> {selectedDetail.submitter_username}{" "}
                ({selectedDetail.submitter_email})
              </div>
              <div>
                <strong>Category:</strong>{" "}
                {selectedDetail.category_display_name}
              </div>
              <div>
                <strong>Submitted at:</strong>{" "}
                {new Date(selectedDetail.submitted_at).toLocaleString("hu-HU")}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Question text
              </label>
              <textarea
                value={editForm.questionText}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    questionText: e.target.value,
                  }))
                }
                rows={3}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Difficulty Level
              </label>
              <select
                value={editForm.difficultyLevel}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    difficultyLevel: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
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
                Answer Options
              </label>
              <div className="space-y-2">
                {editForm.answers.map((answer, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="pending-correct"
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
                      className="flex-1 rounded-xl border border-slate-300 px-4 py-2"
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
                value={editForm.explanation}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    explanation: e.target.value,
                  }))
                }
                rows={3}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handleSaveEdit}
                disabled={actionLoading}
                className="rounded-xl bg-slate-700 px-5 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                💾 Save Changes
              </button>
              <button
                onClick={handleApprove}
                disabled={actionLoading}
                className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
              >
                ✅ Approve
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                ❌ Reject
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-slate-600">
        No pending suggestions.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={item.id}
          className="rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-md"
        >
          <div className="mb-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="font-medium text-indigo-600">#{index + 1}</span>
            <span>Difficulty: {item.difficulty_level}</span>
            <span>•</span>
            <span>{item.category_display_name}</span>
            <span>•</span>
            <span>Submitted by: {item.submitter_username}</span>
          </div>
          <h3 className="mb-3 text-lg font-semibold text-slate-800">
            {item.question_text}
          </h3>
          <button
            onClick={() => handleOpenDetail(item.id)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Open
          </button>
        </div>
      ))}
    </div>
  );
}