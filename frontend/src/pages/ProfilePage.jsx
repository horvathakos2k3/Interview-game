import React, { useEffect, useMemo, useState } from "react";
import { fetchMyStats, fetchMyHistory } from "../services/userApi";
import MySuggestionsList from "../components/MySuggestionsList.jsx";

export default function ProfilePage({ onBack, onLogout, currentUser }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [openCategory, setOpenCategory] = useState(null);

  useEffect(() => {
    Promise.all([fetchMyStats(), fetchMyHistory()])
      .then(([statsData, historyData]) => {
        setStats(statsData.data);
        setHistory(historyData?.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const groupedHistory = useMemo(() => {
    const groups = {};

    for (const item of history) {
      if (!groups[item.category]) {
        groups[item.category] = {
          category: item.category,
          attempts: [],
        };
      }

      groups[item.category].attempts.push(item);
    }

    return Object.values(groups).map((group) => ({
      ...group,
      count: group.attempts.length,
    }));
  }, [history]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800">
        <div className="text-xl font-medium">Profil betöltése...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <button
            onClick={onBack}
            className="self-start px-5 py-2.5 bg-white/15 hover:bg-white/25 rounded-xl transition-all duration-300 shadow-md"
          >
            ← Vissza
          </button>

          <div className="text-center flex-1">
            <h1 className="text-4xl md:text-5xl font-bold">
              {currentUser?.fullName || "Felhasználó"}
            </h1>
            <p className="text-white/75 mt-2">
              {currentUser?.email || "Nincs email megadva"}
            </p>
          </div>

          <button
            onClick={onLogout}
            className="self-start md:self-auto px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white rounded-xl text-sm shadow transition"
          >
            Kijelentkezés
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
          <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="text-sm font-semibold text-slate-500 mb-2">Összes kvíz</div>
            <div className="text-4xl font-bold">{stats?.total_quizzes}</div>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="text-sm font-semibold text-slate-500 mb-2">Átlag</div>
            <div className="text-4xl font-bold">
              {Number(stats?.avg_percentage || 0).toFixed(1)}%
            </div>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="text-sm font-semibold text-slate-500 mb-2">Legjobb</div>
            <div className="text-4xl font-bold">
              {Number(stats?.best_percentage || 0).toFixed(1)}%
            </div>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="text-sm font-semibold text-slate-500 mb-2">Leggyorsabb</div>
            <div className="text-4xl font-bold">{stats?.fastest_time}s</div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-2xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">📚 Kvíz előzmények</h2>

          {groupedHistory.length === 0 ? (
            <div className="bg-white/10 rounded-2xl p-6 text-white/80 border border-white/10">
              Még nincs kitöltött kvíz.
            </div>
          ) : (
            <div className="space-y-4">
              {groupedHistory.map((group) => {
                const isOpen = openCategory === group.category;

                return (
                  <div
                    key={group.category}
                    className="bg-white text-slate-900 rounded-2xl shadow-lg overflow-hidden cursor-pointer transition duration-300 hover:shadow-2xl hover:-translate-y-0.5"
                    onClick={() => setOpenCategory(isOpen ? null : group.category)}
                  >
                    <div className="p-5 md:p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-bold">{group.category}</h3>
                          <p className="text-sm text-slate-500 mt-1">
                            Kitöltések száma: {group.count}
                          </p>
                        </div>

                        <div className="bg-slate-100 rounded-xl px-4 py-3 text-sm">
                          <span className="block text-slate-500 text-xs mb-1">
                            Összes próbálkozás
                          </span>
                          <span className="font-semibold">{group.count} alkalom</span>
                        </div>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-slate-200 bg-slate-50 px-5 md:px-6 py-5">
                        <div className="space-y-3">
                          {group.attempts.map((attempt) => (
                            <div
                              key={attempt.id}
                              className="bg-white rounded-xl border border-slate-200 p-4"
                            >
                              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {new Date(attempt.completed_at).toLocaleString()}
                                  </p>
                                  <p className="text-sm text-slate-500">
                                    Kvíz próbálkozás
                                  </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                                  <div className="bg-slate-100 rounded-xl px-4 py-2">
                                    <span className="block text-slate-500 text-xs mb-1">
                                      Pontszám
                                    </span>
                                    <span className="font-semibold">
                                      {attempt.score}/{attempt.total_questions}
                                    </span>
                                  </div>

                                  <div className="bg-slate-100 rounded-xl px-4 py-2">
                                    <span className="block text-slate-500 text-xs mb-1">
                                      Eredmény
                                    </span>
                                    <span className="font-semibold">
                                      {attempt.percentage}%
                                    </span>
                                  </div>

                                  <div className="bg-slate-100 rounded-xl px-4 py-2">
                                    <span className="block text-slate-500 text-xs mb-1">
                                      Idő
                                    </span>
                                    <span className="font-semibold">
                                      {attempt.time_spent}s
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 md:p-8 shadow-2xl mt-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">💡 Saját javaslataim</h2>
          <MySuggestionsList />
        </div>
      </div>
    </div>
  );
}