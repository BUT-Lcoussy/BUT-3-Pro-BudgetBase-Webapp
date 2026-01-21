import React from "react";

export default function DetailButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="
        group relative flex items-center justify-center gap-2 px-5 py-2
        text-sm font-semibold tracking-wide text-white
        bg-gradient-to-r from-indigo-500 to-violet-600
        hover:from-indigo-600 hover:to-violet-700
        rounded-full shadow-md transition-all duration-300 ease-in-out
        hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95
        focus:outline-none focus:ring-4 focus:ring-indigo-200
      "
    >
      <span>Détailler l'analyse</span>
      <svg 
        className="w-4 h-4 transition-transform group-hover:translate-x-1" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
    </button>
  );
}