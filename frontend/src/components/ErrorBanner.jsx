import React from "react";

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="mt-4 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-red-200">
      ⚠️ {message}
      {onRetry && (
        <button
          onClick={onRetry}
          className="ml-4 px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm transition-colors"
        >
          Újrapróbálás
        </button>
      )}
    </div>
  );
}