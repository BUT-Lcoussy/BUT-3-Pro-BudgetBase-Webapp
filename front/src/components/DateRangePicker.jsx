// import React, { useState, useEffect, useRef } from "react";

// export default function DateRangePicker({ year, onChange }) {
//   const [isEditing, setIsEditing] = useState(false);
//   const [tempYear, setTempYear] = useState(year);
//   const inputRef = useRef(null);

//   useEffect(() => {
//     setTempYear(year);
//   }, [year]);

//   useEffect(() => {
//     if (isEditing && inputRef.current) {
//       inputRef.current.focus();
//     }
//   }, [isEditing]);

//   const handlePrev = (e) => {
//     e.stopPropagation(); // Évite de déclencher le mode édition si mal placé
//     onChange({ year: (parseInt(year, 10) - 1).toString() });
//   };

//   const handleNext = (e) => {
//     e.stopPropagation();
//     onChange({ year: (parseInt(year, 10) + 1).toString() });
//   };

//   const handleSubmit = () => {
//     setIsEditing(false);
//     // Validation basique : 4 chiffres
//     if (/^\d{4}$/.test(tempYear)) {
//       onChange({ year: tempYear });
//     } else {
//       setTempYear(year); // Reset si invalide
//     }
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter") {
//       handleSubmit();
//     } else if (e.key === "Escape") {
//       setIsEditing(false);
//       setTempYear(year);
//     }
//   };

//   return (
//     <div className="flex items-center gap-4">
//       {/* Bouton Précédent */}
//       <button
//         onClick={handlePrev}
//         className="
//           p-2 rounded-full text-slate-400 bg-white border border-transparent
//           hover:border-indigo-100 hover:text-indigo-600 hover:shadow-sm hover:bg-indigo-50 
//           transition-all duration-200
//         "
//         aria-label="Année précédente"
//       >
//         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
//         </svg>
//       </button>

//       {/* Zone Année (Texte ou Input) */}
//       <div className="relative min-w-[120px] text-center">
//         {isEditing ? (
//           <input
//             ref={inputRef}
//             type="text"
//             value={tempYear}
//             onChange={(e) => setTempYear(e.target.value)}
//             onBlur={handleSubmit}
//             onKeyDown={handleKeyDown}
//             maxLength={4}
//             className="
//               w-full text-4xl md:text-5xl font-extrabold text-indigo-600 text-center bg-transparent 
//               border-b-2 border-indigo-200 focus:border-indigo-600 outline-none
//               py-0 leading-tight tracking-tight
//             "
//           />
//         ) : (
//           <h1
//             onClick={() => setIsEditing(true)}
//             className="
//               text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight cursor-pointer
//               hover:text-indigo-600 transition-colors select-none
//               title-year
//             "
//             title="Cliquez pour changer l'année"
//           >
//             {year}
//           </h1>
//         )}
//       </div>

//       {/* Bouton Suivant */}
//       <button
//         onClick={handleNext}
//         className="
//           p-2 rounded-full text-slate-400 bg-white border border-transparent
//           hover:border-indigo-100 hover:text-indigo-600 hover:shadow-sm hover:bg-indigo-50 
//           transition-all duration-200
//         "
//         aria-label="Année suivante"
//       >
//         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
//         </svg>
//       </button>
//     </div>
//   );
// }

import React, { useState, useRef, useEffect } from "react";
import { useYears } from "../contexts/YearsContext";

export default function DateRangePicker({ year, onChange }) {
  const { availableYears, loading } = useYears();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const currentYearInt = parseInt(year, 10);

  // Fermer le menu si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrev = (e) => {
    e.stopPropagation();
    onChange({ year: (currentYearInt - 1).toString() });
  };

  const handleNext = (e) => {
    e.stopPropagation();
    onChange({ year: (currentYearInt + 1).toString() });
  };

  const selectYear = (y) => {
    onChange({ year: y });
    setIsOpen(false);
  };

  return (
    <div className="relative flex items-center gap-4 select-none" ref={containerRef}>
      
      {/* Bouton Précédent */}
      <button
        onClick={handlePrev}
        className="p-2 rounded-full bg-white text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:shadow-sm transition-all"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Zone Centrale (Dropdown Trigger) */}
      <div className="relative">
        <div 
          onClick={() => setIsOpen(!isOpen)}
          className="group cursor-pointer flex flex-col items-center z-10 relative"
          title="Cliquez pour voir les années disponibles"
        >
          <div className="flex items-center gap-2">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">
              {year}
            </h1>
            <svg 
                className={`w-5 h-5 text-slate-300 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} 
                fill="none" 
                stroke="black" 
                viewBox="0 0 24 24"
            >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Indicateur si l'année actuelle a des données */}
          <div className="h-4 flex items-center mt-1">
             {availableYears.includes(year) ? (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Données disponibles</span>
                </span>
             ) : (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-50 border border-red-100">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-wide">Données indisponibles</span>
                </span>
             )}
          </div>
        </div>

        {/* --- MENU DÉROULANT --- */}
        {isOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-fadeIn origin-top">
                <div className="px-4 py-2 border-b border-slate-50 mb-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Années Analysées</p>
                </div>
                
                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="p-4 text-center text-xs text-slate-400">Chargement...</div>
                    ) : availableYears.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400 italic">Aucune donnée</div>
                    ) : (
                        availableYears.map((y) => (
                            <button
                                key={y}
                                onClick={() => selectYear(y)}
                                className={`
                                    w-full text-left px-4 py-2.5 text-sm font-medium flex items-center justify-between
                                    hover:bg-indigo-50 transition-colors
                                    ${y === year ? "bg-indigo-50 text-indigo-700" : "text-slate-600"}
                                `}
                            >
                                {y}
                                {y === year && (
                                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                )}
                            </button>
                        ))
                    )}
                </div>
                
                {/* Option pour revenir à aujourd'hui si pas dans la liste */}
                {!availableYears.includes(new Date().getFullYear().toString()) && (
                    <div className="border-t border-slate-50 mt-1 pt-1">
                        <button
                            onClick={() => selectYear(new Date().getFullYear().toString())}
                            className="w-full text-left px-4 py-2 text-xs font-medium text-slate-400 hover:text-indigo-600 hover:bg-slate-50"
                        >
                            Aller à l'année courante ({new Date().getFullYear()})
                        </button>
                    </div>
                )}
            </div>
        )}
      </div>

      {/* Bouton Suivant */}
      <button
        onClick={handleNext}
        className="p-2 rounded-full bg-white text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:shadow-sm transition-all"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}