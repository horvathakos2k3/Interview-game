import React, { useState } from "react";

export default function AuthModal({
  isOpen,
  mode = "login",
  onClose,
  onSwitchMode,
  onSubmit,
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  if (!isOpen) return null;

  const isRegister = mode === "register";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    if (!formData.email || !formData.password) {
      return "Email és jelszó kötelező";
    }

    if (!formData.email.includes("@")) {
      return "Érvénytelen email cím";
    }

    if (formData.password.length < 6) {
      return "A jelszónak legalább 6 karakter hosszúnak kell lennie";
    }

    if (isRegister) {
      if (!formData.fullName) {
        return "A név megadása kötelező";
      }

      if (formData.password !== formData.confirmPassword) {
        return "A jelszavak nem egyeznek";
      }
    }

    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    onSubmit?.(formData, mode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-800">
            {isRegister ? "Regisztráció" : "Bejelentkezés"}
          </h2>

          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-100 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <input
              type="text"
              name="fullName"
              placeholder="Teljes név"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            />
          )}

          <input
            type="email"
            name="email"
            placeholder="Email cím"
            value={formData.email}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-3"
          />

          <input
            type="password"
            name="password"
            placeholder="Jelszó"
            value={formData.password}
            onChange={handleChange}
            className="w-full rounded-xl border px-4 py-3"
          />

          {isRegister && (
            <input
              type="password"
              name="confirmPassword"
              placeholder="Jelszó megerősítése"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full rounded-xl border px-4 py-3"
            />
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-white font-semibold hover:bg-indigo-700"
          >
            {isRegister ? "Regisztráció" : "Bejelentkezés"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          {isRegister ? "Van már fiókod?" : "Nincs még fiókod?"}{" "}
          <button
            onClick={() => {
              setError("");
              onSwitchMode();
            }}
            className="text-indigo-600 font-semibold"
          >
            {isRegister ? "Bejelentkezés" : "Regisztráció"}
          </button>
        </div>
      </div>
    </div>
  );
}