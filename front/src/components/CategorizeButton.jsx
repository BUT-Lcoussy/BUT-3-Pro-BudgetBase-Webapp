import React from "react";

export default function CategorizeButton({ onCategorize, loading }) {
  return (
    <div className="mt-6">
      <button
        onClick={onCategorize}
        disabled={loading}
        className={`"px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition"
          ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}
        `}
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Chargement...
          </div>
        ) : (
          "Catégoriser"
        )}
      </button>
    </div>
  );
}
