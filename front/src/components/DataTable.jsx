// import React from "react";

// export default function DataTable({ table }) {
//   return (
//     <div className="mt-8 w-full max-w-4xl bg-white shadow-lg rounded-xl overflow-hidden">
//       <div className="p-4 border-b border-gray-200">
//         <h2 className="text-xl font-bold text-gray-800">{table.name}</h2>
//       </div>
//       <div className="overflow-x-auto">
//         <table className="min-w-full border-collapse">
//           <thead className="bg-gray-100">
//             <tr>
//               {Object.keys(table.data[0] || {}).map((key) => (
//                 <th
//                   key={key}
//                   className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b"
//                 >
//                   {key}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {table.data.map((row, i) => (
//               <tr key={i} className="odd:bg-white even:bg-gray-50">
//                 {Object.values(row).map((value, j) => (
//                   <td key={j} className="px-4 py-2 text-sm text-gray-600 border-b">
//                     {String(value)}
//                   </td>
//                 ))}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }


import React from "react";

export default function DataTable({
  data = [],
  columns = [],
  isExpandable = false,
  expandedRow,
  onRowClick,
  subData = [],
  loadingSub = false,
}) {
  return (
    <table className="min-w-full border-collapse text-left">
      <thead>
        <tr>
          {columns.map((col, index) => (
            <th
              key={index}
              className={`
                bg-slate-50 sticky top-0 z-10 
                py-3 px-4 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 select-none
                ${index === columns.length - 1 ? "text-right pr-6" : "text-left pl-6"}
              `}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-50 bg-white">
        {data.map((row) => {
          // On identifie si la ligne est étendue
          // row.category est la clé utilisée dans AnalysisTable
          const isExpanded = isExpandable && expandedRow === row.category;

          return (
            <React.Fragment key={row.id || row.category}>
              {/* --- LIGNE PRINCIPALE (Catégorie) --- */}
              <tr
                onClick={() => isExpandable && onRowClick && onRowClick(row.category)}
                className={`
                  group transition-all duration-200 ease-in-out
                  ${isExpandable ? "cursor-pointer hover:bg-slate-50" : ""}
                  ${isExpanded ? "bg-slate-50 shadow-[inset_3px_0_0_0_#6366f1]" : ""}
                `}
              >
                {columns.map((col, idx) => (
                  <td
                    key={idx}
                    className={`
                        py-4 px-4 whitespace-nowrap text-sm text-slate-700
                        ${idx === columns.length - 1 ? "text-right pr-6" : "text-left pl-6"}
                    `}
                  >
                    {/* Utilisation de la fonction render si elle existe, sinon affichage brut */}
                    {col.render ? col.render(row, false) : row[col.accessor]}
                  </td>
                ))}
              </tr>

              {/* --- ZONE DÉPLIÉE (Sous-opérations) --- */}
              {isExpanded && (
                <tr>
                  <td colSpan={columns.length} className="p-0 bg-slate-50/50 border-b border-slate-100 shadow-inner">
                    <div className="animate-fadeIn">
                      
                      {loadingSub ? (
                        <div className="py-10 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                          <svg className="animate-spin h-6 w-6 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span className="text-xs font-medium uppercase tracking-wide">Chargement...</span>
                        </div>
                      ) : subData.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 text-sm italic">
                          Aucune opération trouvée pour cette catégorie.
                        </div>
                      ) : (
                        <div className="py-2">
                          <table className="w-full">
                            <tbody>
                              {subData.map((subRow) => (
                                <tr 
                                    key={subRow.id} 
                                    className="hover:bg-white transition-colors border-b border-slate-100/50 last:border-0"
                                >
                                  {columns.map((col, subIdx) => (
                                    <td
                                      key={subIdx}
                                      className={`
                                        py-3 px-4 text-sm first:pl-10 
                                        ${subIdx === columns.length - 1 ? "text-right pr-6" : "pl-6"}
                                      `}
                                    >
                                      {/* On passe isChild=true au render pour changer le style (checkboxes, etc.) */}
                                      {col.render
                                        ? col.render(subRow, true)
                                        : subRow[col.accessor]}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          );
        })}
      </tbody>
    </table>
  );
}