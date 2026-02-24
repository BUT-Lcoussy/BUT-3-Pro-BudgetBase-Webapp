// // src/components/AnalysisTable.jsx
// import React from "react";
// import OperationCategoryDropdown from "./OperationCategoryDropdown";


// export default function AnalysisTable({ 
//   title, 
//   categories, 
//   isExpandable = false, 
//   expandedCategory = null,
//   onToggleCategory,
//   operations = [],
//   loadingOps = false,
//   onDeleteOperation,
//   onChangeOperationCategory
// }) {
  
//   // Calcul du total global pour le footer
//   const grandTotal = categories.reduce((acc, cat) => acc + (cat.total_ae || 0), 0);

//   return (
//     <div className="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden mt-6">
//       {/* En-tête du tableau (Titre) */}
//       <div className="p-4 border-b border-gray-200 bg-gray-50">
//         <h2 className="text-xl font-bold text-gray-800">{title}</h2>
//       </div>

//       <div>
//         {categories.length === 0 ? (
//           <div className="p-8 text-center text-gray-500">Aucune donnée disponible.</div>
//         ) : (
//           categories.map((cat, idx) => {
//             const isOpen = isExpandable && expandedCategory === cat.category;
            
//             return (
//               <div key={idx} className="border-b border-gray-100 last:border-0">
                
//                 {/* Ligne Catégorie (Header) */}
//                 <div
//                   onClick={() => isExpandable && onToggleCategory && onToggleCategory(cat.category)}
//                   className={`flex justify-between items-center p-5 transition 
//                     ${isExpandable ? "cursor-pointer hover:bg-blue-50" : "cursor-default"}
//                     ${isOpen ? "bg-blue-50" : ""}
//                   `}
//                 >
//                   <div className="flex items-center gap-3">
//                     {/* Indicateur visuel d'extension */}
//                     {isExpandable && (
//                         <span className={`text-gray-400 transform transition-transform ${isOpen ? "rotate-90" : ""}`}>
//                             ▶
//                         </span>
//                     )}
//                     <span className="font-medium text-gray-800 text-lg">
//                       {cat.category}
//                     </span>
//                   </div>
//                   <span className="font-bold text-gray-900">
//                     {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cat.total_ae)}
//                   </span>
//                 </div>

//                 {/* Zone Détails (Affichée uniquement si extensible et ouverte) */}
//                 {isOpen && (
//                   <div className="bg-gray-50 px-5 py-2 border-t border-blue-100 shadow-inner">
//                     {loadingOps ? (
//                       <div className="py-4 text-center text-gray-500 text-sm flex justify-center gap-2">
//                         <span className="animate-spin">↻</span> Chargement...
//                       </div>
//                     ) : operations.length === 0 ? (
//                       <div className="py-4 text-center text-gray-400 text-sm italic">
//                         Aucune opération trouvée pour cette sélection.
//                       </div>
//                     ) : (
//                       <ul className="space-y-2 mb-4 mt-2">
//                         {operations.map((op) => (
//                           <li
//                             key={op.id}
//                             className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex justify-between items-start group hover:border-blue-300 transition"
//                           >
//                             <div className="text-sm text-gray-700 flex-1 pr-4">
//                               {op.type == "ej" ? (
//                                 <div>
//                                   <div className="font-semibold text-grey-900 mb-0.5">
//                                       FOURNISSEURS : {op.current_operation?.fournisseur || "Fournisseur non disponible"}
//                                   </div>
//                                   <div className="font-semibold text-blue-900 mb-0.5">
//                                       {op.current_operation?.libelle || "Libellé non disponible"}
//                                   </div>
//                                   <div className="text-xs text-gray-500 flex gap-2">
//                                     <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono">
//                                       {op.id}
//                                     </span>
//                                     <span>{op.year}</span>
//                                   </div>
//                                 </div>
//                               ) : (
//                                 <div>
//                                   <div className="font-semibold text-grey-900 mb-0.5">
//                                       LIBELLE : {op.current_operation?.libelle || "Libellé non disponible"}
//                                   </div>
//                                   <div className="font-semibold text-blue-900 mb-0.5">
//                                       {op.current_operation?.motif || "Motif non disponible"}
//                                   </div>
//                                   <div className="text-xs text-gray-500 flex gap-2">
//                                     <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono">
//                                       {op.id}
//                                     </span>
//                                     <span>{op.year}</span>
//                                   </div>
//                                 </div>
//                               )}
//                             </div>

//                             <div className="flex items-center gap-4">
//                                 <span className="font-mono font-medium text-gray-900">
//                                     {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(op.ae)}
//                                 </span>
//                                 <OperationCategoryDropdown
//                                   categories={categories.map(c => c.category)}
//                                   currentCategory={op.category}
//                                   operationId={op.id} // ⚡️ indispensable
//                                   onCategoryUpdated={(newCategory) =>
//                                     onChangeOperationCategory && onChangeOperationCategory(op.id, newCategory)
//                                   }
//                                 />
//                                 {/* {onDeleteOperation && (
//                                     <button
//                                         onClick={(e) => {
//                                             e.stopPropagation();
//                                             onDeleteOperation(op.id);
//                                         }}
//                                         title="Supprimer"
//                                         className="text-gray-300 hover:text-red-600 transition p-1.5 hover:bg-red-50 rounded-full"
//                                     >
//                                        🗑
//                                     </button>
//                                 )} */}
//                             </div>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           })
//         )}

//         {/* Footer Total */}
//         <div className="flex justify-between items-center p-6 bg-gray-100 border-t border-gray-200">
//           <span className="text-xl font-bold text-gray-800">TOTAL ANNÉE</span>
//           <span className="text-2xl font-bold text-blue-800">
//               {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(grandTotal)}
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import OperationCategoryDropdown from "./OperationCategoryDropdown";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(amount);
};

export default function AnalysisTable({
  toCategorizeData,
  categories = [],
  totalYearAE = 0,
  expandedCategory,
  onToggleCategory,
  operations = [],
  loadingOps,
  onRefresh,
  onDeleteOperation,
  selectedCrbs = [],
}) {
  const { year } = useParams();
  const [selectedOps, setSelectedOps] = useState(new Set());
  const [lastSelectedId, setLastSelectedId] = useState(null); // Pour le Shift+Click

  // Reset sélection quand on change de catégorie
  useEffect(() => {
    setSelectedOps(new Set());
    setLastSelectedId(null);
  }, [expandedCategory]);

  // Gestion intelligente du Clic sur une ligne
  const handleOpClick = (opId, event) => {
    // On empêche la propagation pour ne pas déclencher d'autres clics si imbriqués
    event.stopPropagation();

    const newSet = new Set(selectedOps);
    const opIds = operations.map(o => o.id); // Liste ordonnée des IDs affichés

    if (event.shiftKey && lastSelectedId) {
        // --- SÉLECTION DE PLAGE (Shift + Clic) ---
        // On évite la sélection de texte native du navigateur
        window.getSelection().removeAllRanges();

        const start = opIds.indexOf(lastSelectedId);
        const end = opIds.indexOf(opId);
        
        if (start !== -1 && end !== -1) {
            const min = Math.min(start, end);
            const max = Math.max(start, end);
            const rangeIds = opIds.slice(min, max + 1);
            
            // On ajoute toute la plage à la sélection existante
            rangeIds.forEach(id => newSet.add(id));
        }
    } else if (event.ctrlKey || event.metaKey) {
        // --- BASCULE (Ctrl + Clic / Cmd + Clic) ---
        if (newSet.has(opId)) {
            newSet.delete(opId);
        } else {
            newSet.add(opId);
        }
        setLastSelectedId(opId);
        setLastSelectedId(opId);
    } else {
        if (newSet.size === 1 && newSet.has(opId)) {
            newSet.clear();
            setLastSelectedId(null);
        } else {
            newSet.clear();
            newSet.add(opId);
            setLastSelectedId(opId);
        }
    }

    setSelectedOps(newSet);
  };

  const categoryNames = categories.map((c) => c.category);

  // --- SIDEBAR FIXE ---
  const renderFloatingSidebar = () => {
    const hasSelection = selectedOps.size > 0;

    return (
      <div className="sticky top-20 hidden xl:block w-72 shrink-0">
        <div className="flex flex-col gap-4 z-40 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 relative overflow-hidden group hover:shadow-xl transition-all">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Total Annuel {year}</p>
            <p className="text-3xl font-extrabold text-slate-800 tracking-tight">
              {formatCurrency(totalYearAE)}
            </p>
          </div>

          {hasSelection && (
            <div className="bg-slate-800 rounded-2xl shadow-xl p-5 text-white animate-slideInRight border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-lg">{selectedOps.size} sélectionné(s)</span>
                <button 
                  onClick={() => setSelectedOps(new Set())}
                  className="text-xs bg-slate-600 hover:bg-slate-500 px-2 py-1 rounded text-slate-200 transition-colors"
                >
                  Annuler
                </button>
              </div>
              
              <div className="space-y-3 relative z-50">
                <div className="relative">
                  <OperationCategoryDropdown 
                      year={year}
                      categories={categoryNames}
                      currentCategory={expandedCategory} 
                      selectedIds={Array.from(selectedOps)}
                      onUpdate={() => {
                          setSelectedOps(new Set());
                        //   if (onDeleteOperation) onDeleteOperation();
                        if (onRefresh) onRefresh();
                      }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative p-4 border-b border-gray-200 bg-gray-50">
      {/* Conteneur Flex principal */}
      <div className="flex gap-6 items-start">
        
        {/* COLONNE DE GAUCHE (Tableau + Blocs) */}
        {/* On garde flex-1 ici pour qu'il prenne tout l'espace restant */}
        <div className="flex-1 min-w-0">
          
          {/* Bloc "À Catégoriser" */}
          {toCategorizeData && (
              <ToCategorizeBlock 
                  data={toCategorizeData} 
                  expanded={expandedCategory === "À catégoriser"}
                  onToggle={() => onToggleCategory("À catégoriser")}
                  operations={operations}
                  loading={loadingOps}
                  selectedOps={selectedOps}
                  onOpClick={handleOpClick}
              />
          )}

          {/* Tableau des Catégories */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-visible w-full sticky top-0">
              <table className="w-full border-separate text-left table-fixed">
                  <thead className="bg-slate-50 z-20 shadow-sm border-b border-slate-100">
                      <tr>
                          <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider w-[33%]">
                              Catégories
                          </th>
                          <th className="py-4 px-6 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[33%]">
                              Nombre d'opérations
                          </th>
                          <th className="py-4 px-6 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-[33%]">
                              Montant (AE)
                          </th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {categories.map((cat) => {
                          const isExpanded = expandedCategory === cat.category;
                          const isEmpty = cat.operation_nb === 0;
                          const dotColor = isEmpty ? "bg-red-400 ring-red-100" : "bg-emerald-500 ring-emerald-100";

                          return (
                              <React.Fragment key={cat.category}>
                                  {/* LIGNE PARENT */}
                                  <tr 
                                      onClick={() => !isEmpty && onToggleCategory(cat.category)}
                                      className={`
                                          group transition-all duration-200
                                          ${isEmpty ? "cursor-not-allowed bg-slate-50/60 opacity-70" : "cursor-pointer hover:bg-slate-50"}
                                          ${isExpanded ? "bg-indigo-50/40 bg-slate-50" : ""}
                                      `}
                                  >
                                      <td className="py-5 px-6">
                                          <div className="flex items-center gap-4">
                                              <div className={`w-3 h-3 rounded-full ring-4 ring-opacity-50 ${dotColor}`}></div>
                                              <span className={`font-bold text-lg ${isEmpty ? "text-slate-400" : "text-slate-700"}`}>
                                                  {cat.category}
                                              </span>
                                          </div>
                                      </td>
                                      <td className="py-5 px-6 text-center">
                                          <span className={`
                                              inline-flex px-3 py-1 rounded-full text-xs font-bold border shadow-sm
                                              ${isEmpty ? "bg-white text-slate-300 border-slate-100" : "bg-white text-slate-600 border-slate-200"}
                                          `}>
                                              {cat.operation_nb} Opérations
                                          </span>
                                      </td>
                                      <td className="py-5 px-6 text-right">
                                          <span className={`text-lg font-bold tracking-tight ${isEmpty ? "text-slate-300" : (cat.total_ae < 0 ? "text-rose-600" : "text-emerald-600")}`}>
                                              {formatCurrency(cat.total_ae)}
                                          </span>
                                      </td>
                                  </tr>

                                  {/* LIGNE ENFANT */}
                                  {isExpanded && (
                                      <tr>
                                          <td colSpan="3" className="p-0 border-b border-slate-200">
                                              <OperationsSubTable 
                                                  operations={operations}
                                                  loading={loadingOps}
                                                  selectedOps={selectedOps}
                                                  onOpClick={handleOpClick}
                                                  selectedCrbs={selectedCrbs}
                                              />
                                          </td>
                                      </tr>
                                  )}
                              </React.Fragment>
                          );
                      })}
                  </tbody>
              </table>
          </div>
        </div> {/* FIN DE LA COLONNE GAUCHE (flex-1) */}

        {/* COLONNE DE DROITE (Sidebar) */}
        {/* Placée ici, elle devient une colonne adjacente grâce au flex du parent */}
        {renderFloatingSidebar()} 

      </div>
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function ToCategorizeBlock({ data, expanded, onToggle, operations, loading, selectedOps, onOpClick }) {
    const isClean = data.operation_nb === 0;
    
    return (
        <div className={`
            mb-8 rounded-2xl border transition-all duration-300 shadow-sm overflow-hidden
            ${isClean ? "bg-emerald-50/50 border-emerald-100 opacity-80" : "bg-white border-orange-200 shadow-orange-100 ring-1 ring-orange-50"}
        `}>
            <div className={`p-6 flex items-center justify-between ${!isClean && "cursor-pointer hover:bg-orange-50/30 transition-colors"}`} onClick={!isClean ? onToggle : undefined}>
                <div className="flex items-center gap-5">
                    <div className={`
                        w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold shadow-sm
                        ${isClean ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600 animate-pulse"}
                    `}>
                        {isClean ? "✓" : "!"}
                    </div>
                    <div>
                        <h3 className={`text-lg font-bold ${isClean ? "text-emerald-900" : "text-slate-800"}`}>
                            À catégoriser
                        </h3>
                        <p className={`text-sm ${isClean ? "text-emerald-700" : "text-orange-700 font-medium"}`}>
                            {isClean ? "Tout est traité." : `${data.operation_nb} opération(s) en attente.`}
                        </p>
                    </div>
                </div>
                {!isClean && (
                    <div className="text-right">
                        <div className="text-2xl font-extrabold text-orange-600">
                            {formatCurrency(data.total_ae)}
                        </div>
                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-wide mt-1 inline-block">
                            {expanded ? "Masquer" : "Voir détails"}
                        </span>
                    </div>
                )}
            </div>

            {expanded && !isClean && (
                <div className="border-t border-orange-100 bg-orange-50/10">
                    <OperationsSubTable 
                        operations={operations}
                        loading={loading}
                        selectedOps={selectedOps}
                        onOpClick={onOpClick}
                    />
                </div>
            )}
        </div>
    );
}

function OperationsSubTable({ operations, loading, selectedOps, onOpClick, selectedCrbs }) {
    if (loading) return <div className="py-12 text-center text-slate-400 flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div><span className="text-xs font-bold uppercase">Chargement...</span></div>;
    if (operations.length === 0) return <div className="py-6 text-center text-slate-400 italic text-sm">Aucune opération.</div>;

    return (
        <table className="w-full table-fixed bg-slate-50/30">
            <thead className="bg-slate-50 z-20 shadow-sm border-b border-slate-100">
                <tr>
                    <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider w-[30%]">
                        Détails Opérations
                    </th>
                    <th className="py-4 px-6 text-center text-xs font-bold text-slate-500 uppercase tracking-wider w-[25%]">
                        Informations
                    </th>
                    <th className="py-4 px-6 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-[25%]">
                        Répartition Entités
                    </th>
                    <th className="py-4 px-6 text-right text-xs font-bold text-slate-500 uppercase tracking-wider w-[20%]">
                        Montant (AE)
                    </th>
                </tr>
            </thead>
            <tbody>
                {operations.map((op) => {
                    const isEj = op.type === "ej";
                    const isSelected = selectedOps.has(op.id);
                    
                    const hasFilter = selectedCrbs && selectedCrbs.length > 0;
                    const opBesAssociated = op.budget_entity || [];
                    const filteredAmount = hasFilter
                        ? opBesAssociated
                            .filter(d => selectedCrbs.includes(d.be_id))
                            .reduce((sum, d) => sum + (Number(d.ae) || 0), 0)
                        : op.ae;
                    const besNotSelected = opBesAssociated.filter(d => !selectedCrbs.includes(d.be_id));
                    const besSelected = opBesAssociated.filter(d => selectedCrbs.includes(d.be_id));

                    return (
                        <tr 
                            key={op.id} 
                            onClick={(e) => onOpClick(op.id, e)}
                            className={`
                                transition-all duration-150 border-b border-slate-200/50 last:border-0 cursor-pointer select-none
                                ${isSelected 
                                    ? "bg-indigo-50 border-l-4 border-l-indigo-500 shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)]" 
                                    : "border-l-4 border-l-transparent hover:bg-white hover:border-l-slate-300"}
                            `}
                        >
                            {/* COL 1: INFOS RICHES (Design demandé) */}
                            <td className="py-4 px-6 align-top">
                                <div className="flex flex-col gap-1 w-full pl-2">
                                    {isEj ? (
                                        // CAS EJ
                                        <>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">Fournisseur</span>
                                                <span className="font-bold text-slate-800 text-sm">
                                                    {op.current_operation?.fournisseur || "Non disponible"}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        // CAS AUTRE
                                        <>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">Libellé</span>
                                                <span className="font-bold text-slate-800 text-sm">
                                                    {op.current_operation?.libelle || "Non disponible"}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                    
                                    {/* Metadonnées (ID / Année) */}
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[15px] font-mono">
                                            {op.id}
                                        </span>
                                    </div>
                                </div>
                            </td>

                            {/* COL 2: Info Tiers / Date */}
                            <td className="py-4 px-4 text-center align-top">
                                <div className="flex flex-col items-center gap-2 mt-1">
                                    {isEj ? (
                                        // CAS EJ
                                        <>
                                            <div className="text-sm font-medium text-indigo-700 leading-snug">
                                                {op.current_operation?.libelle || "Libellé non disponible"}
                                            </div>
                                        </>
                                    ) : (
                                        // CAS AUTRE
                                        <>
                                            <div className="text-sm font-medium text-indigo-700 leading-snug">
                                                {op.current_operation?.motif || "Motif non disponible"}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </td>

                            {/* COL 3: Liste entités */}
                            <td className="py-4 px-4 text-right align-top">
                                <div className="flex flex-col items-end gap-1.5">
                                    <div className="flex flex-wrap justify-end gap-1.5 max-w-[280px]">
                                        {besSelected.map((be, idx) => (
                                            <div 
                                                key={idx} 
                                                className="inline-flex items-center rounded-md bg-white px-2 py-1 text-[10px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 shadow-sm hover:bg-slate-50 transition-colors"
                                            >
                                                <span className="font-bold text-indigo-500 mr-1">{be.be_id}</span>
                                                <span className="font-bold text-emerald-600 border-l border-slate-200 ml-1 pl-1">
                                                    {formatCurrency(be.ae)}
                                                </span>
                                            </div>
                                        ))}
                                        {besNotSelected.map((be, idx) => (
                                            <div 
                                                key={idx} 
                                                className="inline-flex items-center rounded-md bg-white px-2 py-1 text-[10px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 shadow-sm hover:bg-slate-50 transition-colors"
                                            >
                                                <span className="font-bold text-slate-400 mr-1">{be.be_id}</span>
                                                <span className="font-bold text-slate-400 border-l border-slate-200 ml-1 pl-1">
                                                    {formatCurrency(be.ae)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </td>

                            {/* COL 4: Montant */}
                            <td className="py-4 px-6 text-right align-top">
                                <div className="pt-1 flex flex-col items-end gap-0.5">
                                    <div className={`flex items-center gap-2 whitespace-nowrap ${hasFilter ? "border-t border-slate-100 pt-1" : ""}`}>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                            Total —
                                        </span>
                                        <span className={`font-mono font-bold text-sm ${op.ae < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                                            {formatCurrency(op.ae)}
                                        </span>
                                    </div>
                                    {hasFilter && (
                                        <div className="flex items-center gap-2 whitespace-nowrap">
                                            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-tight">
                                                Filtre par entités —
                                            </span>
                                            <span className={`font-mono font-bold text-sm ${filteredAmount < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                                                {formatCurrency(filteredAmount)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}