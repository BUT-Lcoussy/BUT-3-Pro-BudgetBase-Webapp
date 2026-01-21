import React, { useState, useEffect, useRef } from "react";

export default function DateRangePicker({ year, onChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempYear, setTempYear] = useState(year);
  const inputRef = useRef(null);

  useEffect(() => {
    setTempYear(year);
  }, [year]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handlePrev = (e) => {
    e.stopPropagation(); // Évite de déclencher le mode édition si mal placé
    onChange({ year: (parseInt(year, 10) - 1).toString() });
  };

  const handleNext = (e) => {
    e.stopPropagation();
    onChange({ year: (parseInt(year, 10) + 1).toString() });
  };

  const handleSubmit = () => {
    setIsEditing(false);
    // Validation basique : 4 chiffres
    if (/^\d{4}$/.test(tempYear)) {
      onChange({ year: tempYear });
    } else {
      setTempYear(year); // Reset si invalide
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "Escape") {
      setIsEditing(false);
      setTempYear(year);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {/* Bouton Précédent */}
      <button
        onClick={handlePrev}
        className="
          p-2 rounded-full text-slate-400 bg-white border border-transparent
          hover:border-indigo-100 hover:text-indigo-600 hover:shadow-sm hover:bg-indigo-50 
          transition-all duration-200
        "
        aria-label="Année précédente"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Zone Année (Texte ou Input) */}
      <div className="relative min-w-[120px] text-center">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={tempYear}
            onChange={(e) => setTempYear(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={handleKeyDown}
            maxLength={4}
            className="
              w-full text-4xl md:text-5xl font-extrabold text-indigo-600 text-center bg-transparent 
              border-b-2 border-indigo-200 focus:border-indigo-600 outline-none
              py-0 leading-tight tracking-tight
            "
          />
        ) : (
          <h1
            onClick={() => setIsEditing(true)}
            className="
              text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight cursor-pointer
              hover:text-indigo-600 transition-colors select-none
              title-year
            "
            title="Cliquez pour changer l'année"
          >
            {year}
          </h1>
        )}
      </div>

      {/* Bouton Suivant */}
      <button
        onClick={handleNext}
        className="
          p-2 rounded-full text-slate-400 bg-white border border-transparent
          hover:border-indigo-100 hover:text-indigo-600 hover:shadow-sm hover:bg-indigo-50 
          transition-all duration-200
        "
        aria-label="Année suivante"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}