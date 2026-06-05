import React, { useState } from "react";
import SuggestQuestionModal from "../components/SuggestQuestionModal.jsx";

export default function ResultsPage({
  selectedCategory,
  finalScore = 0,
  totalQuestions = 0,
  finalPercentage = 0,
  onReset,
  onRetrySame,
  currentUser,
  categories = [],
}) {
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-xl p-8 shadow-2xl text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">🎯 Kvíz vége</h2>

          <p className="text-lg text-gray-700 mb-4">
            Kategória: <strong>{selectedCategory?.display_name}</strong>
          </p>

          <p className="text-lg text-gray-700 mb-4">
            Elért pontszám: <strong>{finalScore}</strong> / {totalQuestions}
          </p>

          <p className="text-lg text-gray-700 mb-8">
            Eredmény: <strong>{finalPercentage}%</strong>
          </p>

          <div className="space-y-4">
            <button
              onClick={onReset}
              className="w-full px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300"
            >
              🔄 Vissza a főoldalra
            </button>

            <button
              onClick={onRetrySame}
              className="w-full px-8 py-3 bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-teal-700 transition-all duration-300"
            >
              🎯 Ugyanez újra
            </button>

            {currentUser && (
              <button
                onClick={() => setIsSuggestModalOpen(true)}
                className="w-full px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg font-semibold hover:from-amber-600 hover:to-orange-700 transition-all duration-300"
              >
                💡 Új kérdés javaslása
              </button>
            )}
          </div>
        </div>
      </div>

      <SuggestQuestionModal
        isOpen={isSuggestModalOpen}
        onClose={() => setIsSuggestModalOpen(false)}
        categories={categories}
      />
    </div>
  );
}