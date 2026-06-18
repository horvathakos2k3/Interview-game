import React, { useState } from "react";
import { createCategory } from "../services/adminApi.js";

export const COLOR_OPTIONS = [
  { value: "bg-red-500", label: "Red", hex: "#ef4444" },
  { value: "bg-orange-500", label: "Orange", hex: "#f97316" },
  { value: "bg-amber-500", label: "Amber", hex: "#f59e0b" },
  { value: "bg-yellow-500", label: "Yellow", hex: "#eab308" },
  { value: "bg-lime-500", label: "Lime", hex: "#84cc16" },
  { value: "bg-green-500", label: "Green", hex: "#22c55e" },
  { value: "bg-emerald-500", label: "Emerald", hex: "#10b981" },
  { value: "bg-teal-500", label: "Teal", hex: "#14b8a6" },
  { value: "bg-cyan-500", label: "Cyan", hex: "#06b6d4" },
  { value: "bg-sky-500", label: "Sky", hex: "#0ea5e9" },
  { value: "bg-blue-500", label: "Blue", hex: "#3b82f6" },
  { value: "bg-indigo-500", label: "Indigo", hex: "#6366f1" },
  { value: "bg-violet-500", label: "Violet", hex: "#8b5cf6" },
  { value: "bg-purple-500", label: "Purple", hex: "#a855f7" },
  { value: "bg-fuchsia-500", label: "Fuchsia", hex: "#d946ef" },
  { value: "bg-pink-500", label: "Pink", hex: "#ec4899" },
  { value: "bg-rose-500", label: "Rose", hex: "#f43f5e" },
];

export const EMOJI_GROUPS = [
  {
    label: "Tech",
    emojis: [
      "💻", "🖥️", "⌨️", "🖱️", "📱", "🔧", "⚙️", "🛠️", "🔌", "💾",
      "🌐", "🔒", "🛡️", "🐛", "🧪", "🤖", "🧠", "📡", "☁️", "🔗",
    ],
  },
  {
    label: "Education",
    emojis: [
      "📚", "📖", "📝", "✏️", "🎓", "📊", "📈", "💡", "🔬", "🧮",
      "📐", "🗂️", "📋", "🏆", "⭐", "🎯", "🚀", "✅", "❓", "🔍",
    ],
  },
  {
    label: "Languages",
    emojis: [
      "☕", "🐍", "⚛️", "🟨", "🅰️", "🐘", "💎", "🦀", "🐹", "🍃",
      "🔷", "🎨", "🗄️", "📦", "🔥", "⚡", "🧊", "🐳", "🐙", "🦊",
    ],
  },
];

const emptyQuestion = () => ({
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

export default function CreateCategoryForm({ onCategoryCreated }) {
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("bg-blue-500");
  const [hoveredColor, setHoveredColor] = useState(null);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleDisplayNameChange = (val) => {
    setDisplayName(val);
    if (!name || name === slugify(displayName)) {
      setName(slugify(val));
    }
  };

  const updateQuestion = (qIndex, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIndex ? { ...q, [field]: value } : q))
    );
  };

  const updateAnswer = (qIndex, aIndex, field, value) => {
    setQuestions((prev) =>
      prev.map((q, qi) =>
        qi === qIndex
          ? {
              ...q,
              answers: q.answers.map((a, ai) =>
                ai === aIndex ? { ...a, [field]: value } : a
              ),
            }
          : q
      )
    );
  };

  const setCorrectAnswer = (qIndex, aIndex) => {
    setQuestions((prev) =>
      prev.map((q, qi) =>
        qi === qIndex
          ? {
              ...q,
              answers: q.answers.map((a, ai) => ({
                ...a,
                isCorrect: ai === aIndex,
              })),
            }
          : q
      )
    );
  };

  const addQuestion = () => setQuestions((prev) => [...prev, emptyQuestion()]);

  const removeQuestion = (qIndex) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== qIndex));
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (!displayName.trim()) return setError("Display name is required.");
    if (!name.trim()) return setError("Slug (name) is required.");
    if (!icon.trim()) return setError("Icon is required. Click an emoji above.");

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim())
        return setError(`Question ${i + 1}: question text is required.`);
      if (!q.explanation.trim())
        return setError(`Question ${i + 1}: explanation is required.`);
      if (q.answers.some((a) => !a.optionText.trim()))
        return setError(`Question ${i + 1}: all answer fields must be filled.`);
    }

    try {
      setSubmitting(true);
      await createCategory({
        name: name.trim(),
        displayName: displayName.trim(),
        description: description.trim() || null,
        icon: icon.trim(),
        color,
        questions,
      });

      setSuccess(`Category "${displayName}" created successfully!`);
      setName("");
      setDisplayName("");
      setDescription("");
      setIcon("");
      setColor("bg-blue-500");
      setQuestions([emptyQuestion()]);

      if (onCategoryCreated) onCategoryCreated();
    } catch (err) {
      setError(err.message || "Failed to create category.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedColorObj = COLOR_OPTIONS.find((c) => c.value === color);
  const displayedColorObj = hoveredColor
    ? COLOR_OPTIONS.find((c) => c.value === hoveredColor)
    : selectedColorObj;

  return (
    <div className="mt-6 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="mb-4 text-xl font-semibold text-slate-800">
          Category Details
        </h2>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Display Name *
            </label>
            <input
              type="text"
              placeholder="e.g. React Basics"
              value={displayName}
              onChange={(e) => handleDisplayNameChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Slug (URL name) *
            </label>
            <input
              type="text"
              placeholder="e.g. react-basics"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
            />
            <p className="mt-1 text-xs text-slate-500">
              Unique identifier — lowercase, no spaces (auto-generated from
              display name)
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <input
              type="text"
              placeholder="Short description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
            />
          </div>

          {/* ---- Icon picker (emoji grid) ---- */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Icon * {icon && <span className="ml-2 text-2xl">{icon}</span>}
            </label>
            {EMOJI_GROUPS.map((group) => (
              <div key={group.label} className="mb-3">
                <p className="mb-1 text-xs font-semibold text-slate-500 uppercase">
                  {group.label}
                </p>
                <div className="flex flex-wrap gap-1">
                  {group.emojis.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setIcon(em)}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition-all hover:scale-110 hover:bg-slate-200 ${
                        icon === em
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

          {/* ---- Color picker (swatch grid) ---- */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Color *
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  onMouseEnter={() => setHoveredColor(c.value)}
                  onMouseLeave={() => setHoveredColor(null)}
                  className={`h-9 w-9 rounded-lg transition-all hover:scale-110 ${c.value} ${
                    color === c.value
                      ? "ring-2 ring-offset-2 ring-slate-800"
                      : ""
                  }`}
                  title={`${c.label} (${c.hex})`}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div
                className={`h-8 w-8 rounded-lg ${
                  displayedColorObj?.value || "bg-gray-500"
                }`}
              />
              <span className="text-sm text-slate-600">
                {displayedColorObj?.label || "—"}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {displayedColorObj?.hex || ""}
              </span>
            </div>
          </div>

          {/* ---- Live preview ---- */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Preview
            </label>
            <div
              className={`inline-flex items-center gap-3 rounded-xl px-5 py-3 text-white ${color}`}
            >
              <span className="text-2xl">{icon || "?"}</span>
              <span className="font-semibold">
                {displayName || "Category Name"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ---- Questions ---- */}
      {questions.map((q, qIndex) => (
        <div
          key={qIndex}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-800">
              Question {qIndex + 1}
            </h2>
            {questions.length > 1 && (
              <button
                type="button"
                onClick={() => removeQuestion(qIndex)}
                className="rounded-lg bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
              >
                Remove
              </button>
            )}
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Question text"
              value={q.questionText}
              onChange={(e) =>
                updateQuestion(qIndex, "questionText", e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
            />

            <textarea
              placeholder="Explanation (shown after answering)"
              value={q.explanation}
              onChange={(e) =>
                updateQuestion(qIndex, "explanation", e.target.value)
              }
              rows={3}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800"
            />

            <select
              value={q.difficultyLevel}
              onChange={(e) =>
                updateQuestion(qIndex, "difficultyLevel", Number(e.target.value))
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
              <p className="text-sm font-medium text-slate-700">
                Answers (select the correct one with the radio button)
              </p>
              {q.answers.map((a, aIndex) => (
                <div key={aIndex} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={`new-cat-q${qIndex}-correct`}
                    checked={Boolean(a.isCorrect)}
                    onChange={() => setCorrectAnswer(qIndex, aIndex)}
                  />
                  <input
                    type="text"
                    placeholder={`Answer ${aIndex + 1}`}
                    value={a.optionText}
                    onChange={(e) =>
                      updateAnswer(qIndex, aIndex, "optionText", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-4 py-2 text-slate-800"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={addQuestion}
          className="rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700"
        >
          + Add Another Question
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="rounded-xl bg-green-600 px-5 py-3 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create Category"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-100 px-4 py-3 text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-green-100 px-4 py-3 text-green-700">
          {success}
        </div>
      )}
    </div>
  );
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}