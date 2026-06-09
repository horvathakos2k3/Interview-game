import React, { useEffect, useState } from "react";
import {
  fetchMyPendingQuestions,
  withdrawMyPendingQuestion,
} from "../services/pendingQuestionsApi.js";

function formatRelative(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffSeconds = Math.floor((date - now) / 1000);

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  const ranges = [
    { unit: "year", seconds: 365 * 24 * 60 * 60 },
    { unit: "month", seconds: 30 * 24 * 60 * 60 },
    { unit: "day", seconds: 24 * 60 * 60 },
    { unit: "hour", seconds: 60 * 60 },
    { unit: "minute", seconds: 60 },
    { unit: "second", seconds: 1 },
  ];

  for (const { unit, seconds } of ranges) {
    if (Math.abs(diffSeconds) >= seconds || unit === "second") {
      return rtf.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "";
}

const STATUS_BADGE = {
  pending: {
    label: "⏳ Pending",
    className: "bg-amber-100 text-amber-800 border border-amber-300",
  },
  approved: {
    label: "✅ Approved",
    className: "bg-green-100 text-green-800 border border-green-300",
  },
  rejected: {
    label: "❌ Rejected",
    className: "bg-red-100 text-red-800 border border-red-300",
  },
};

export default function MySuggestionsList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  const loadList = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await fetchMyPendingQuestions();
      setItems(Array.isArray(result?.data?.items) ? result.data.items : []);
    } catch (err) {
      console.error("Failed to load my suggestions:", err);
      setError(err.message || "Failed to load my suggestions");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleWithdraw = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this suggestion? This cannot be undone."
    );
    if (!confirmed) return;

    setWithdrawingId(id);
    try {
      await withdrawMyPendingQuestion(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Failed to withdraw suggestion:", err);
      alert(err.message || "Failed to withdraw the suggestion");
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading suggestions...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-slate-600">
        You haven't submitted any suggestions yet. You can do so after completing a quiz!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const badge = STATUS_BADGE[item.status] || STATUS_BADGE.pending;
        const isWithdrawing = withdrawingId === item.id;

        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
              <span className="text-sm text-slate-500">
                {item.category_display_name}
              </span>
              <span className="text-sm text-slate-400">•</span>
              <span className="text-sm text-slate-500">
                Submitted {formatRelative(item.submitted_at)}
              </span>
            </div>

            <h3 className="mb-2 text-base font-semibold text-slate-800">
              {item.question_text}
            </h3>

            {item.status === "rejected" && item.rejection_reason && (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                <strong>Reason:</strong> {item.rejection_reason}
              </div>
            )}

            {item.status === "approved" && (
              <div className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
                Thank you for your contribution! The question has been added to the list.
              </div>
            )}

            {item.status === "pending" && (
              <div className="mt-3">
                <button
                  onClick={() => handleWithdraw(item.id)}
                  disabled={isWithdrawing}
                  className="rounded-lg bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isWithdrawing ? "Withdrawing..." : "Withdraw"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}