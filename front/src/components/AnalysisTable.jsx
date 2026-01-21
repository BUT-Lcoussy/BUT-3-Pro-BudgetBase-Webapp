// src/components/AnalysisTable.jsx
import React from "react";
import OperationCategoryDropdown from "./OperationCategoryDropdown";


export default function AnalysisTable({ 
  title, 
  categories, 
  isExpandable = false, 
  expandedCategory = null,
  onToggleCategory,
  operations = [],
  loadingOps = false,
  onDeleteOperation,
  onChangeOperationCategory
}) {
  
  // Calcul du total global pour le footer
  const grandTotal = categories.reduce((acc, cat) => acc + (cat.total_ae || 0), 0);

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden mt-6">
      {/* En-tête du tableau (Titre) */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      </div>

      <div>
        {categories.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Aucune donnée disponible.</div>
        ) : (
          categories.map((cat, idx) => {
            const isOpen = isExpandable && expandedCategory === cat.category;
            
            return (
              <div key={idx} className="border-b border-gray-100 last:border-0">
                
                {/* Ligne Catégorie (Header) */}
                <div
                  onClick={() => isExpandable && onToggleCategory && onToggleCategory(cat.category)}
                  className={`flex justify-between items-center p-5 transition 
                    ${isExpandable ? "cursor-pointer hover:bg-blue-50" : "cursor-default"}
                    ${isOpen ? "bg-blue-50" : ""}
                  `}
                >
                  <div className="flex items-center gap-3">
                    {/* Indicateur visuel d'extension */}
                    {isExpandable && (
                        <span className={`text-gray-400 transform transition-transform ${isOpen ? "rotate-90" : ""}`}>
                            ▶
                        </span>
                    )}
                    <span className="font-medium text-gray-800 text-lg">
                      {cat.category}
                    </span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cat.total_ae)}
                  </span>
                </div>

                {/* Zone Détails (Affichée uniquement si extensible et ouverte) */}
                {isOpen && (
                  <div className="bg-gray-50 px-5 py-2 border-t border-blue-100 shadow-inner">
                    {loadingOps ? (
                      <div className="py-4 text-center text-gray-500 text-sm flex justify-center gap-2">
                        <span className="animate-spin">↻</span> Chargement...
                      </div>
                    ) : operations.length === 0 ? (
                      <div className="py-4 text-center text-gray-400 text-sm italic">
                        Aucune opération trouvée pour cette sélection.
                      </div>
                    ) : (
                      <ul className="space-y-2 mb-4 mt-2">
                        {operations.map((op) => (
                          <li
                            key={op.id}
                            className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex justify-between items-start group hover:border-blue-300 transition"
                          >
                            <div className="text-sm text-gray-700 flex-1 pr-4">
                              {op.type == "ej" ? (
                                <div>
                                  <div className="font-semibold text-grey-900 mb-0.5">
                                      FOURNISSEURS : {op.current_operation?.fournisseur || "Fournisseur non disponible"}
                                  </div>
                                  <div className="font-semibold text-blue-900 mb-0.5">
                                      {op.current_operation?.libelle || "Libellé non disponible"}
                                  </div>
                                  <div className="text-xs text-gray-500 flex gap-2">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono">
                                      {op.id}
                                    </span>
                                    <span>{op.year}</span>
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <div className="font-semibold text-grey-900 mb-0.5">
                                      LIBELLE : {op.current_operation?.libelle || "Libellé non disponible"}
                                  </div>
                                  <div className="font-semibold text-blue-900 mb-0.5">
                                      {op.current_operation?.motif || "Motif non disponible"}
                                  </div>
                                  <div className="text-xs text-gray-500 flex gap-2">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-mono">
                                      {op.id}
                                    </span>
                                    <span>{op.year}</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-4">
                                <span className="font-mono font-medium text-gray-900">
                                    {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(op.ae)}
                                </span>
                                <OperationCategoryDropdown
                                  categories={categories.map(c => c.category)}
                                  currentCategory={op.category}
                                  operationId={op.id} // ⚡️ indispensable
                                  onCategoryUpdated={(newCategory) =>
                                    onChangeOperationCategory && onChangeOperationCategory(op.id, newCategory)
                                  }
                                />
                                {onDeleteOperation && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteOperation(op.id);
                                        }}
                                        title="Supprimer"
                                        className="text-gray-300 hover:text-red-600 transition p-1.5 hover:bg-red-50 rounded-full"
                                    >
                                       🗑
                                    </button>
                                )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Footer Total */}
        <div className="flex justify-between items-center p-6 bg-gray-100 border-t border-gray-200">
          <span className="text-xl font-bold text-gray-800">TOTAL ANNÉE</span>
          <span className="text-2xl font-bold text-blue-800">
              {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(grandTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}