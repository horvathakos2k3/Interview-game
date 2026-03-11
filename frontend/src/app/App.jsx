import React, { useEffect, useState, useCallback } from "react";
import HomePage from "../pages/HomePage.jsx";
import { fetchCategories } from "../services/quizApi.js";

export default function App() {
  const [categories, setCategories] = useState([]); // mindig tömb
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetchCategories();
      const list = Array.isArray(res?.data) ? res.data : [];

      // csak ahol van kérdés
      const withQuestions = list.filter((c) => Number(c.question_count) > 0);
      setCategories(withQuestions);
    } catch (e) {
      console.error(e);
      setError("Nem sikerült betölteni a kategóriákat. Ellenőrizd hogy a backend fut.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <HomePage
      loading={loading}
      error={error}
      categories={categories}
      onRetry={loadCategories}
      onStartQuiz={(cat) => console.log("Start quiz later:", cat)}
    />
  );
}