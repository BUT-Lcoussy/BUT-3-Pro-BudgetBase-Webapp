import React from "react";

export default function DetailButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1 rounded-full border shadow-sm hover:shadow-md transition"
    >
      Détailler
    </button>
  );
}
