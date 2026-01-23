// import React, { useState, useRef, useEffect } from "react";

// export default function OperationCategoryDropdown({
//   categories,
//   currentCategory,
//   operationId,
//   onCategoryUpdated, // callback vers AnalysisTable
// }) {
//   const [isOpen, setIsOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const ref = useRef(null);

//   useEffect(() => {
//     function handleClickOutside(e) {
//       if (ref.current && !ref.current.contains(e.target)) {
//         setIsOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleSelect = async (newCategory) => {
//     setIsOpen(false);
//     if (newCategory === currentCategory) return;

//     setLoading(true);
//     try {
//       const res = await fetch(`/api/v1/analyse/${year}/detail/${encodeURIComponent(expandedOldCategory)}/${id}/${encodeURIComponent(expandedNewCategory)}`, {
//       // const res = await fetch(`/api/v1/operation/${operationId}/category`, {
//         // method: "PATCH",
//         // headers: {
//         //   "Content-Type": "application/json",
//         // },
//         // body: JSON.stringify({ category: newCategory }),
//       });

//       if (!res.ok) {
//         throw new Error(`Failed to update category: ${res.status}`);
//       }

//       // Met à jour le parent
//       if (onCategoryUpdated) onCategoryUpdated(newCategory);
//     } catch (err) {
//       console.error(err);
//       alert("Erreur lors de la mise à jour de la catégorie");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="relative" ref={ref}>
//       <button
//         onClick={(e) => {
//           e.stopPropagation();
//           setIsOpen(!isOpen);
//         }}
//         className={`text-xs px-2 py-1 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 ${
//           loading ? "opacity-50 cursor-not-allowed" : ""
//         }`}
//         disabled={loading}
//       >
//         {loading ? "Chargement..." : "Modifier catégorie"}
//       </button>

//       {isOpen && (
//         <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
//           {categories.map((cat) => (
//             <button
//               key={cat}
//               onClick={(e) => {
//                 e.stopPropagation();
//                 handleSelect(cat);
//               }}
//               className={`block w-full text-left px-4 py-2 text-sm transition
//                 ${cat === currentCategory
//                   ? "bg-blue-50 text-blue-800 font-semibold"
//                   : "hover:bg-gray-50"
//                 }
//               `}
//             >
//               {cat}
//             </button>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }


import React, { useState, useRef, useEffect } from "react";

import { useAuth } from "../contexts/AuthContext";

export default function OperationCategoryDropdown({
  year,
  categories,
  currentCategory,    // Correspond à :oldCategory ou :category dans les routes
  operationId,
  selectedIds = [],
  onUpdate,
}) {
  const { authFetch } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  // Gestion Single vs Bulk
  const isBulkMode = selectedIds && selectedIds.length > 0;
  const targetIds = isBulkMode ? selectedIds : [operationId];
  const count = targetIds.length;

  // On filtre pour ne pas afficher la catégorie actuelle ni "À catégoriser" dans la liste de choix
  const availableCategories = categories.filter(
    (c) => c !== "À catégoriser" && c !== currentCategory
  );

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- ACTION : RECATEGORIZE ---
  const handleRecategorize = async (newCategory) => {
    setIsOpen(false);
    setLoading(true);

    try {
      // Construction URL selon server.go :
      // PUT /api/v1/analyse/:year/detail/:oldCategory/recategorize/:newCategory
      // Note : On encode les paramètres pour gérer les espaces et caractères spéciaux
      const encodedOld = encodeURIComponent(currentCategory || "null");
      const encodedNew = encodeURIComponent(newCategory);
      
      const url = `/api/v1/analyse/${year}/detail/${encodedOld}/recategorize/${encodedNew}`;
      
      const res = await authFetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: targetIds }),
      });

      if (!res.ok) {
        // Tentative de lire l'erreur du back
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erreur serveur lors de la recatégorisation");
      }
      
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error(err);
      alert(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // --- ACTION : UNCATEGORIZE ---
  const handleUncategorize = async () => {
    if (!window.confirm(`Voulez-vous vraiment retirer ${count} opération(s) de cette catégorie ?`)) return;
    
    setIsOpen(false);
    setLoading(true);

    try {
      // Construction URL selon server.go :
      // PUT /api/v1/analyse/:year/detail/:category/uncategorize
      const encodedCat = encodeURIComponent(currentCategory || "null");
      
      const url = `/api/v1/analyse/${year}/detail/${encodedCat}/uncategorize`;
      
      const res = await authFetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: targetIds }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Erreur serveur lors de la décatégorisation");
      }

      if (onUpdate) onUpdate();
    } catch (err) {
      console.error(err);
      alert(`Erreur : ${err.message}`);
    } finally {
      setLoading(false);
    }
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
          flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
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
               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Traitement...
          </span>
        ) : isBulkMode ? (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            Recatégoriser {count} sélection(s)
          </>
        ) : (
          <>
            <span>Recatégoriser</span>
            {/* <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m9 5 7 7-7 7" /></svg> */}
          </>
        )}
      </button>

      {/* DROPDOWN MENU */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 ring-1 ring-black ring-opacity-5 z-50 animate-fadeIn origin-top-right">
          
          <div className="px-4 py-3 border-b border-slate-50 bg-slate-50/50 rounded-t-xl">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {isBulkMode ? `Action sur ${count} éléments` : "Changer la catégorie"}
            </p>
          </div>

          <div className="max-h-60 overflow-y-auto custom-scrollbar py-1">
            {availableCategories.length === 0 ? (
                <div className="px-4 py-2 text-sm text-slate-400 italic">Aucune autre catégorie disponible</div>
            ) : availableCategories.map((cat) => (
              <button
                key={cat}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRecategorize(cat);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center justify-between group transition-colors"
              >
                <span>{cat}</span>
                <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            ))}
          </div>

          {/* Bouton Uncategorize (qui appelle maintenant la route DELETE/Uncategorize du back) */}
          <div className="border-t border-slate-100 py-1 bg-red-50/30 rounded-b-xl">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUncategorize();
              }}
              className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              Renvoyer dans "À catégoriser"
            </button>
          </div>
        </div>
      )}
    </div>
  );
}