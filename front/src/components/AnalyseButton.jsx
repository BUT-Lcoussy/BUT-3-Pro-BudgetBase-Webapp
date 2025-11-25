import React from "react";

export default function AnalyzeButton({ onAnalyze }) {
  return (
    <div className="mt-6">
      <button
        onClick={onAnalyze}
        className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition"
      >
        Afficher l'analyse
      </button>
    </div>
  );
}