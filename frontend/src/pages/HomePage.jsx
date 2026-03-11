import React from "react";
import CategoryCard from "../components/CategoryCard.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function HomePage({
  loading,
  error,
  categories = [], // <-- ez megakadályozza a map hibát
  onRetry,
  onStartQuiz,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">IT Interjú Gyakorló 🚀</h1>
          <p className="text-xl text-gray-300">Készülj fel az IT interjúkra interaktív kvízekkel</p>

          {error && <ErrorBanner message={error} onRetry={onRetry} />}
        </div>

        {loading ? (
          <div className="text-center">
            <div className="text-white text-xl">Kategóriák betöltése... ⏳</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {categories.map((category) => (
              <CategoryCard
                key={category.name}
                category={category}
                onClick={() => onStartQuiz?.(category)}
              />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <p className="text-gray-400">💡 Válassz egy kategóriát és teszteld a tudásod!</p>
        </div>
      </div>
    </div>
  );
}