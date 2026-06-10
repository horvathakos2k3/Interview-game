import React, { useState, useEffect } from "react";
import {
  fetchComments,
  addComment,
  deleteComment,
} from "../services/feedbackApi.js";

export default function FeedbackComments({ feedbackId, currentUser, onOpenAuth }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchComments(feedbackId);
      setComments(res.data || []);
    } catch (err) {
      console.error("Failed to load comments:", err);
      setError(err.message || "Failed to load comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [feedbackId]);

  const handleAdd = async () => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    setError("");
    try {
      await addComment(feedbackId, newComment.trim());
      setNewComment("");
      await load();
    } catch (err) {
      console.error("Failed to add comment:", err);
      setError(err.message || "Failed to add comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    const ok = window.confirm("Delete this comment?");
    if (!ok) return;
    try {
      await deleteComment(commentId);
      await load();
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert(err.message || "Failed to delete comment");
    }
  };

  // Can the current user delete this comment? (own comment or admin)
  const canDelete = (comment) =>
    currentUser &&
    (currentUser.id === comment.user_id || currentUser.role === "admin");

  return (
    <div className="mt-4 border-t border-slate-100 pt-3">
      {loading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : (
        <div className="space-y-2">
          {comments.length === 0 && (
            <p className="text-xs text-slate-400">No comments yet.</p>
          )}

          {comments.map((comment) => (
            <div
              key={comment.id}
              className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
            >
              <div>
                <span className="text-xs font-semibold text-slate-600">
                  {comment.author_name}
                </span>
                <p className="text-sm text-slate-700">{comment.message}</p>
              </div>
              {canDelete(comment) && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="shrink-0 text-xs text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={currentUser ? "Add a comment..." : "Log in to comment"}
          disabled={!currentUser}
          className="flex-1 rounded-lg border px-3 py-1.5 text-sm disabled:bg-slate-50"
        />
        <button
          onClick={handleAdd}
          disabled={isSubmitting}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "..." : "Post"}
        </button>
      </div>
    </div>
  );
}