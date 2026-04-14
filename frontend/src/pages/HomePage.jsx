import React from "react";
import CategoryCard from "../components/CategoryCard.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function HomePage({
  loading,
  error,
  categories = [],
  onRetry,
  onStartQuiz,
  onOpenProfile,
  onOpenAuth,
  onOpenAdmin,
  currentUser,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
      <div className="container mx-auto px-4 py-8">
        <div className="relative mb-12">
        <div className="absolute top-0 right-0 flex gap-2">
          {currentUser ? (
            <>
              {currentUser.role === "admin" && (
                <button
                  onClick={onOpenAdmin}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl shadow-md"
                >
                  🛠 Admin
                </button>
              )}

              <button
                onClick={onOpenProfile}
                className="px-5 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl transition-all duration-300 shadow-md"
              >
                👤 {currentUser.fullName}
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-300 shadow-md"
            >
              🔐 Bejelentkezés
            </button>
          )}
        </div>

          <div className="text-center pt-2">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-3">
              IT Interjú Gyakorló 🚀
            </h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
              Készülj fel az IT interjúkra interaktív kvízekkel
            </p>
          </div>
        </div>

        {error && <ErrorBanner message={error} onRetry={onRetry} />}

        {loading ? (
          <div className="text-center py-16">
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

        <div className="text-center mt-14">
          <p className="text-gray-300 text-base md:text-lg">
            💡 Válassz egy kategóriát és teszteld a tudásod!
          </p>
        </div>
      </div>
    </div>
  );
}