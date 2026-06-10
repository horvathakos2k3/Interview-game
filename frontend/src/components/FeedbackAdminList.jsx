import React, { useState, useEffect } from "react";
import {
  fetchFeedback,
  updateFeedback,
  deleteFeedback,
} from "../services/feedbackApi.js";

const TYPE_OPTIONS = [
  { value: "bug", label: "🐞 Bug" },
  { value: "idea", label: "💡 Idea" },
  { value: "other", label: "💬 Other" },
];

function StarInput({ rating, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className={`text-2xl ${
            star <= rating ? "text-yellow-400" : "text-slate-300"
          }`}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function FeedbackAdminList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    type: "idea",
    rating: 0,
    message: "",
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchFeedback();
      setItems(res.data || []);
    } catch (err) {
      console.error("Failed to load feedback:", err);
      setError(err.message || "Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      type: item.type,
      rating: item.rating,
      message: item.message,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id) => {
    if (editForm.rating < 1 || editForm.rating > 5) {
      alert("Rating must be between 1 and 5 stars");
      return;
    }
    if (!editForm.message.trim()) {
      alert("Message cannot be empty");
      return;
    }
    try {
      await updateFeedback(id, {
        type: editForm.type,
        rating: Number(editForm.rating),
        message: editForm.message.trim(),
      });
      setEditingId(null);
      await load();
    } catch (err) {
      console.error("Failed to update feedback:", err);
      alert(err.message || "Failed to update feedback");
    }
  };

  const handleDelete = async (id) => {
    const ok = window.confirm(
      "Are you sure you want to delete this feedback? This cannot be undone."
    );
    if (!ok) return;
    try {
      await deleteFeedback(id);
      await load();
    } catch (err) {
      console.error("Failed to delete feedback:", err);
      alert(err.message || "Failed to delete feedback");
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading feedback...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return <p className="text-slate-600">There is no feedback yet.</p>;
  }

  return (
    <div className="mt-6 space-y-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          {editingId === item.id ? (
            // Edit mode
            <div className="space-y-3">
              <select
                value={editForm.type}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, type: e.target.value }))
                }
                className="w-full rounded-xl border px-3 py-2"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <StarInput
                rating={editForm.rating}
                onChange={(value) =>
                  setEditForm((p) => ({ ...p, rating: value }))
                }
              />

              <textarea
                value={editForm.message}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, message: e.target.value }))
                }
                rows={3}
                className="w-full rounded-xl border px-3 py-2"
              />

              <div className="flex gap-2">
                <button
                  onClick={() => saveEdit(item.id)}
                  className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Save
                </button>
                <button
                  onClick={cancelEdit}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            // Read mode
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold uppercase text-slate-500">
                  {item.type}
                </span>
                <span className="text-lg">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={
                        star <= item.rating
                          ? "text-yellow-400"
                          : "text-slate-300"
                      }
                    >
                      ★
                    </span>
                  ))}
                </span>
              </div>

              <p className="mb-3 text-slate-700">{item.message}</p>

              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>— {item.author_name}</span>
                <span>
                  {new Date(item.created_at).toLocaleString("en-US")}
                  {item.updated_at ? " (edited)" : ""}
                </span>
              </div>
                <p className="mb-3 text-sm font-semibold text-slate-600">
                👍 {item.vote_count} {item.vote_count === 1 ? "vote" : "votes"}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(item)}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}