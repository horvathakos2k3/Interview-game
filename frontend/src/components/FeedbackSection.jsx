import React, { useState, useEffect } from "react";
import { fetchFeedback, voteFeedback } from "../services/feedbackApi.js";
import FeedbackModal from "./FeedbackModal.jsx";
import FeedbackComments from "./FeedbackComments.jsx";
const TYPE_BADGE = {
  bug: { label: "🐞 Bug", className: "bg-red-100 text-red-700" },
  idea: { label: "💡 Idea", className: "bg-blue-100 text-blue-700" },
  other: { label: "💬 Other", className: "bg-slate-100 text-slate-700" },
};

function Stars({ rating }) {
  return (
    <span className="text-lg" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? "text-yellow-400" : "text-slate-300"}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function FeedbackSection({ currentUser, onOpenAuth }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openComments, setOpenComments] = useState(null);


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

  const handleSendClick = () => {
    if (currentUser) {
      setIsModalOpen(true);
    } else if (onOpenAuth) {
      onOpenAuth();
    }
  };

  const handleVote = async (item) => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }

    // Optimistic update: change the UI immediately, before the server answers
    setItems((prev) =>
      prev.map((f) =>
        f.id === item.id
          ? {
              ...f,
              has_voted: !f.has_voted,
              vote_count: f.vote_count + (f.has_voted ? -1 : 1),
            }
          : f
      )
    );

    try {
      await voteFeedback(item.id);
    } catch (err) {
      console.error("Failed to vote:", err);
      // Roll back on failure by reloading the real state from the server
      load();
    }
  };

  const toggleComments = (id) => {
    setOpenComments((prev) => (prev === id ? null : id));
  };


  return (
    <div className="mt-16 max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl md:text-3xl font-bold text-white">
          💬 What people are saying
        </h2>
        <button
          onClick={handleSendClick}
          className="rounded-xl bg-white/15 px-5 py-2 font-semibold text-white hover:bg-white/25 transition"
        >
          {currentUser ? "Send feedback" : "Log in to send feedback"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-300">Loading feedback... ⏳</p>
      ) : items.length === 0 ? (
        <p className="text-gray-300">
          No feedback yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const badge = TYPE_BADGE[item.type] || TYPE_BADGE.other;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-5 shadow-md"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  <Stars rating={item.rating} />
                </div>
                <p className="mb-3 text-slate-700">{item.message}</p>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>— {item.author_name}</span>
                  <span>
                    {new Date(item.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {item.updated_at ? " (edited)" : ""}
                  </span>
                </div>
                <button
                  onClick={() => handleVote(item)}
                  className={`mt-3 flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold transition ${
                    item.has_voted
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  👍 {item.vote_count}
                </button>

                <button
                  onClick={() => toggleComments(item.id)}
                  className="mt-3 ml-2 rounded-full px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  💬 Comments
                </button>

                {openComments === item.id && (
                  <FeedbackComments
                    feedbackId={item.id}
                    currentUser={currentUser}
                    onOpenAuth={onOpenAuth}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitted={load}
      />
    </div>
  );
}