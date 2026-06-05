import React, { useEffect, useState } from "react";
import {
  fetchMyPendingQuestions,
  withdrawMyPendingQuestion,
} from "../services/pendingQuestionsApi.js";

// Egyszerű relatív idő formattáló (pl. "2 napja", "3 órája")
function formatRelative(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffSeconds = Math.floor((date - now) / 1000);

  const rtf = new Intl.RelativeTimeFormat("hu", { numeric: "auto" });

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
    label: "⏳ Várakozó",
    className: "bg-amber-100 text-amber-800 border border-amber-300",
  },
  approved: {
    label: "✅ Elfogadva",
    className: "bg-green-100 text-green-800 border border-green-300",
  },
  rejected: {
    label: "❌ Elutasítva",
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
      console.error("Saját javaslatok betöltése sikertelen:", err);
      setError(err.message || "Nem sikerült betölteni a javaslatokat");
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
      "Biztosan visszavonod ezt a javaslatot? Ez nem visszavonható."
    );
    if (!confirmed) return;

    setWithdrawingId(id);
    try {
      await withdrawMyPendingQuestion(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Visszavonás sikertelen:", err);
      alert(err.message || "Nem sikerült visszavonni a javaslatot");
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) {
    return <p className="text-slate-600">Javaslatok betöltése...</p>;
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
        Még nem küldtél be javaslatot. Egy kvíz végén megteheted!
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
                Beküldve {formatRelative(item.submitted_at)}
              </span>
            </div>

            <h3 className="mb-2 text-base font-semibold text-slate-800">
              {item.question_text}
            </h3>

            {item.status === "rejected" && item.rejection_reason && (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                <strong>Indoklás:</strong> {item.rejection_reason}
              </div>
            )}

            {item.status === "approved" && (
              <div className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
                Köszönjük a hozzájárulást! A kérdés bekerült a kérdések közé.
              </div>
            )}

            {item.status === "pending" && (
              <div className="mt-3">
                <button
                  onClick={() => handleWithdraw(item.id)}
                  disabled={isWithdrawing}
                  className="rounded-lg bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {isWithdrawing ? "Visszavonás..." : "Visszavonás"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}