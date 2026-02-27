import React, { useState, useRef, useEffect } from "react";

import { useAuth } from "../contexts/AuthContext";

import YearSlider from "./YearSlider";

export default function OperationCategoryDropdown({
  year,
  categories,
  currentCategory,    // Correspond à :oldCategory ou :category dans les routes
  operationId,
  selectedIds = [],
  onUpdate,
}) {
  const { authFetch } = useAuth();
  const [mode, setMode] = useState(null);
  const [targetYear, setTargetYear] = useState(year);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  // Gestion Single vs Bulk
  const isBulkMode = selectedIds && selectedIds.length > 0;
  const targetIds = isBulkMode ? selectedIds : [operationId];
  const count = targetIds.length;

  // On filtre pour ne pas afficher la catégorie actuelle ni "À catégoriser" dans la liste de choix
  const availableCategories = categories.filter(
    (c) => c != "À Catégoriser" && c != currentCategory
  );

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
        setMode(null);
        setTargetYear(year);
        setYearOffset(0);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- ACTION : RECATEGORIZE ---
  const handleRecategorize = async (newCategory, newYear = year) => {
    setIsOpen(false);
    setLoading(true);

    try {
      const encodedOld = encodeURIComponent(currentCategory || "null");
      const encodedNew = encodeURIComponent(newCategory);
      const url = `/api/v1/analyse/${year}/detail/${encodedOld}/recategorize/${newYear}/${encodedNew}`;

      const res = await authFetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: targetIds }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erreur serveur lors de la recatégorisation");
      }

      if (onUpdate) onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- ACTION : UNCATEGORIZE ---
  const handleUncategorize = async (targetYear = year) => {
    setIsOpen(false);
    setLoading(true);

    try {
      let res;

      if (targetYear !== year) {
        const encodedOld = encodeURIComponent(currentCategory || "null");
        const encodedNew = encodeURIComponent("À Catégoriser");
        const url = `/api/v1/analyse/${year}/detail/${encodedOld}/recategorize/${targetYear}/${encodedNew}`;

        res = await authFetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: targetIds }),
        });
      } else {
        // Même année → route uncategorize classique
        const encodedCat = encodeURIComponent(currentCategory || "null");
        const url = `/api/v1/analyse/${year}/detail/${encodedCat}/uncategorize`;

        res = await authFetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: targetIds }),
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erreur serveur lors de la décatégorisation");
      }

      if (onUpdate) onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeYear = (newYear) => {
    handleRecategorize(currentCategory, newYear);
  };

  return (
    <div className="relative inline-block text-left" ref={ref}>
      {/* BOUTON PRINCIPAL */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        disabled={loading || (isBulkMode && count === 0)}
        className={`
          whitespace-nowrap flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
          ${isBulkMode 
            ? "bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:shadow-lg"
            : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
          }
          ${loading ? "opacity-70 cursor-wait" : ""}
        `}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Traitement...
          </span>
        ) : isBulkMode ? (
          <>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            {count} opérations sélectionné(s)
          </>
        ) : (
          <>
          </>
        )}
      </button>

      {/* DROPDOWN MENU */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 z-50 origin-top-right">
          <div className="px-4 py-3 border-b border-slate-50 bg-slate-50/50 rounded-t-xl">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {isBulkMode ? `Action sur ${count} éléments` : "Actions"}
            </p>
          </div>

          {/* Sélecteur de mode si rien de choisi */}
          {!mode && (
            <div className="p-2 flex flex-col gap-1">
              <button
                onClick={() => setMode("recategorize")}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
              >
                <svg
                  className="w-4 h-4 text-indigo-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.232 5.232l3.536 3.536M9 11l6.5-6.5a2.5 2.5 0 013.536 3.536L12 15H9v-3z"
                  />
                </svg>
                Recatégoriser
              </button>
              <button
                onClick={() => setMode("year")}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2 transition-colors"
              >
                <svg
                  className="w-4 h-4 text-indigo-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Changer l'année
              </button>
            </div>
          )}

          {/* Mode recatégoriser */}
          {mode === "recategorize" && (
            <>
              <button
                onClick={() => setMode(null)}
                className="rounded-md bg-slate-700 hover:bg-slate-600 flex items-center gap-1 px-3 py-1.5 pt-3 ml-3 mb-2 text-[10px] font-bold text-slate-300 uppercase tracking-wider transition-colors shrink-0"
              >
                ← Retour
              </button>
              <YearSlider year={year} targetYear={targetYear} onSelect={setTargetYear} />

              {/* Liste des catégories */}
              <div className="max-h-48 overflow-y-auto py-1 border-t border-slate-100">
                {availableCategories.length === 0 ? (
                  <div className="px-4 py-2 text-sm text-slate-400 italic">
                    Aucune autre catégorie
                  </div>
                ) : (
                  availableCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRecategorize(cat, targetYear);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center justify-between group transition-colors"
                    >
                      <span>{cat}</span>
                      <svg
                        className="w-4 h-4 opacity-0 group-hover:opacity-100 text-indigo-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </button>
                  ))
                )}
              </div>
            </>
          )}

          {/* Mode changer l'année */}
          {mode === "year" && (
            <>
              <button
                onClick={() => setMode(null)}
                className="rounded-md bg-slate-700 hover:bg-slate-600 flex items-center gap-1 px-3 py-1.5 pt-3 ml-3 mb-2 text-[10px] font-bold text-slate-300 uppercase tracking-wider transition-colors shrink-0"
              >
                ← Retour
              </button>
              <YearSlider year={year} targetYear={targetYear} onSelect={handleChangeYear} />
            </>
          )}

          {/* Uncategorize */}
          {mode === "recategorize" && (
          <div className="border-t border-slate-100 py-1 bg-red-50/30 rounded-b-xl">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUncategorize(targetYear);
              }}
              className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Renvoyer dans "À catégoriser"
            </button>
          </div>
        )}
        </div>
      )}
    </div>
  );
}