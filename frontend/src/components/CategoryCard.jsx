import React from "react";

export default function CategoryCard({ category, onClick }) {
  const disabled = Number(category?.question_count || 0) === 0;

  return (
    <div
      onClick={() => (!disabled ? onClick?.() : null)}
      className={`${category?.color || "bg-gray-600"} rounded-xl p-6 text-white transform transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <div className="text-center">
        <div className="text-4xl mb-4">{category?.icon || "📘"}</div>
        <h3 className="text-xl font-semibold mb-2">{category?.display_name || category?.name}</h3>
        <p className="text-sm opacity-90 mb-3">
          {category?.description || "Click to start the quiz"}
        </p>
        <div className="text-sm font-medium">📊 {category?.question_count ?? 0} questions</div>
        {disabled && <div className="text-xs text-red-200 mt-2">Not available yet</div>}
      </div>
    </div>
  );
}