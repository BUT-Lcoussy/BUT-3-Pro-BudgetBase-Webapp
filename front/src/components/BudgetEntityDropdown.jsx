import React, { useState, useRef, useEffect } from "react";

export default function BudgetEntityDropdown({ entities, selectedIds, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fermeture au clic extérieur
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggle = (id) => {
    const newSelection = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    onChange(newSelection);
  };

  const count = selectedIds.length;

  return (
    <div className="relative inline-block w-full" ref={dropdownRef}>
      
      {/* --- TRIGGER (Bouton avec comptage) --- */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="
          w-full bg-white border border-gray-300 rounded-xl shadow-sm px-4 py-3 
          flex justify-between items-center hover:bg-gray-50 transition text-left
        "
      >
        <span className={`text-sm ${count > 0 ? "font-semibold text-blue-900" : "text-gray-600"}`}>
           {count === 0 
             ? "Toutes les entités (par défaut)" 
             : `${count} entité(s) sélectionnée(s)`}
        </span>

        {/* Flèche */}
        <svg 
            className={`h-5 w-5 text-gray-400 transform transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} 
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
        >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {/* --- LISTE DÉROULANTE --- */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-full rounded-xl shadow-xl bg-white ring-1 ring-black ring-opacity-5 z-50 max-h-80 overflow-y-auto animate-fadeIn">
          <div className="py-2">
            {entities.map((be) => {
              const isChecked = selectedIds.includes(be.id);
              // Label complet pour la liste : CRB - SO - SubSO
              const fullLabel = [be.crb, be.so, be.sub_so].filter(Boolean).join(" - ");

              return (
                <div
                  key={be.id}
                  onClick={() => handleToggle(be.id)}
                  className={`
                    flex items-center px-4 py-3 cursor-pointer transition-colors border-l-4
                    ${isChecked ? "bg-blue-50 border-blue-500" : "border-transparent hover:bg-gray-50"}
                  `}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    readOnly
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <div className="ml-3">
                     <p className={`text-sm ${isChecked ? "font-semibold text-blue-900" : "text-gray-700"}`}>
                        {fullLabel || be.id}
                     </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}