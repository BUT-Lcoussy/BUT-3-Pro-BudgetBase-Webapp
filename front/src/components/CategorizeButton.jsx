import React from "react";

export default function CategorizeButton({ onCategorize, loading }) {
  return (
    <button
      onClick={onCategorize}
      disabled={loading}
      className={`
        group relative flex items-center justify-center gap-2 px-6 py-2.5
        text-sm font-semibold tracking-wide text-white
        rounded-full shadow-md transition-all duration-300 ease-in-out
        focus:outline-none focus:ring-4 focus:ring-emerald-200
        ${
          loading
            ? "bg-gray-400 cursor-not-allowed opacity-80"
            : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
        }
      `}
    >
      {loading ? (
        <>
          <svg
            className="w-5 h-5 animate-spin text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>Traitement...</span>
        </>
      ) : (
        <>
          {/* Icône "Tag" ou "Layers" pour illustrer la catégorisation */}
          <svg 
            className="w-5 h-5 transition-transform group-hover:rotate-12" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <span>Lancer la catégorisation</span>
        </>
      )}
    </button>
  );
}