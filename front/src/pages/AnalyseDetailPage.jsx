// import React, { useState, useEffect } from "react";
// import { Link, useParams } from "react-router-dom";
// import Notification from "../components/Notification";
// import AnalysisTable from "../components/AnalysisTable";
// import BudgetEntityDropdown from "../components/BudgetEntityDropdown";

// export default function AnalyseDetailPage() {
//   const { year } = useParams();

//   const [loading, setLoading] = useState(true);
//   const [notification, setNotification] = useState(null);

//   const [budgetEntities, setBudgetEntities] = useState([]);
//   const [categories, setCategories] = useState([]);

//   const [selectedBes, setSelectedBes] = useState([]);
//   const [expandedCategory, setExpandedCategory] = useState(null);
//   const [operations, setOperations] = useState([]);
//   const [loadingOps, setLoadingOps] = useState(false);

//   // --- LOGIQUE D'AFFICHAGE INTELLIGENT ---
//   const getSmartLabel = (id) => {
//     const entity = budgetEntities.find(e => e.id === id);
//     if (!entity) return id;

//     // Si pas de CRB, on affiche l'AE ou l'ID
//     if (!entity.crb) return entity.ae || entity.id;

//     // 1. On cherche s'il y a d'autres entités avec le même CRB
//     const sameCrbCount = budgetEntities.filter(e => e.crb === entity.crb).length;
//     if (sameCrbCount === 1) return entity.crb; // CRB Unique -> "CRB09"

//     // 2. Si doublon CRB, on regarde le couple CRB + SO
//     const sameSoCount = budgetEntities.filter(e => e.crb === entity.crb && e.so === entity.so).length;
//     if (sameSoCount === 1) return `${entity.crb} - ${entity.so}`; // CRB+SO Unique -> "CRB09 - SO1"

//     // 3. Sinon on affiche tout -> "CRB09 - SO1 - SubSO2"
//     return [entity.crb, entity.so, entity.sub_so].filter(Boolean).join(" - ");
//   };

//   const removeBe = (id) => {
//       setSelectedBes(prev => prev.filter(item => item !== id));
//   };

//   useEffect(() => {
//     setSelectedBes(['CRB09/INFO/INFO','CRB14/CFA IUT/BUT INFO']);
//     setExpandedCategory(null);
//     setOperations([]);
//     setBudgetEntities([]);
//   }, [year]);

//   useEffect(() => {
//     if (!year) return;
//     setLoading(true);

//     const params = new URLSearchParams();
//     selectedBes.forEach(id => params.append("be", id));

//     const url = `/api/v1/analyse/${year}/detail?${params.toString()}`;
//     fetch(url)
//       .then((res) => {
//         if (!res.ok) throw new Error("Erreur réseau");
//         return res.json();
//       })
//       .then((data) => {
//         setCategories(data.analyse?.categories || []);
//         setBudgetEntities(prev => {
//             if (prev.length === 0) return data.budget_entities || [];
//             return prev;
//         });
//       })
//       .catch((err) => {
//         console.error(err);
//         setNotification("Impossible de charger les données détaillées.");
//       })
//       .finally(() => setLoading(false));
//   }, [year, selectedBes]);

//   useEffect(() => {
//     if (!expandedCategory) return;
//     fetchOperations();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [expandedCategory, selectedBes]);

//   const fetchOperations = async () => {
//     if (!expandedCategory) return;
//     setLoadingOps(true);
//     setOperations([]);
//     try {
//       const params = new URLSearchParams();
//       selectedBes.forEach(id => params.append("be", id));

//       const url = `/api/v1/analyse/${year}/detail/${encodeURIComponent(expandedCategory)}?${params.toString()}`;
//       console.log(url)
//       const res = await fetch(url);
//       if (!res.ok) throw new Error("Erreur fetch ops");
//       const data = await res.json();
//       setOperations(data.operations || []);
//     } catch (err) {
//       console.error(err);
//       setNotification("Erreur chargement des opérations.");
//     } finally {
//       setLoadingOps(false);
//     }
//   };

//   const handleDelete = async (opId) => {
//     if (!window.confirm("Confirmer la suppression ?")) return;
//     try {
//       const res = await fetch(`/api/v1/delete/operation/${opId}`);
//       if (!res.ok) throw new Error("Erreur suppression");
//       setOperations((prev) => prev.filter(o => o.id !== opId));
//       setNotification("Opération supprimée.");
//       setTimeout(() => setNotification(null), 2000);
//     } catch (err) {
//       setNotification("Erreur suppression.");
//     }
//   };

//   if (loading && budgetEntities.length === 0) return <div className="p-10 text-center">Chargement...</div>;

//   return (
//     <div className="min-h-screen bg-gray-50 p-6">
//       <div className="max-w-5xl mx-auto">

//         {/* Header Navigation */}
//         <div className="flex items-center justify-between mb-8">
//            <h1 className="text-3xl font-bold text-gray-800">Détail des opérations budgétaires de {year}</h1>
//            <Link to={`/${year}`} className="px-4 py-2 bg-white border rounded-full shadow hover:bg-gray-50 transition text-gray-700">
//              ← Retour au menu
//            </Link>
//         </div>

//         {notification && <div className="mb-4"><Notification message={notification} /></div>}

//         {/* ZONE DE FILTRES */}
//         <div className="bg-white p-6 rounded-2xl shadow-sm mb-8 border border-gray-100 flex flex-col md:flex-row gap-6">

//           {/* Colonne Gauche : Le Dropdown */}
//           <div className="w-full md:w-72 flex-shrink-0">
//              <label className="block text-sm font-semibold text-gray-700 mb-2">Filtrer par Entité</label>
//              <BudgetEntityDropdown
//                 entities={budgetEntities}
//                 selectedIds={selectedBes}
//                 onChange={setSelectedBes}
//              />
//           </div>

//           {/* Colonne Droite : Texte d'aide OU Liste des Chips */}
//           <div className="flex-1 pt-0 md:pt-7">
//             {selectedBes.length === 0 ? (
//                 // CAS 1 : Pas de sélection -> Texte d'aide
//                 <div className="h-full flex items-center text-sm text-gray-500 italic border border-transparent px-2">
//                     Sélectionnez une ou plusieurs entités pour filtrer les résultats ci-dessous.
//                     Laisser vide sélectionne tout par défaut.
//                 </div>
//             ) : (
//                 // CAS 2 : Sélection active -> Affichage des "chips"
//                 <div className="flex flex-wrap gap-2">
//                     {selectedBes.map((id) => (
//                          <span
//                             key={id}
//                             className="
//                               select-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
//                               bg-blue-100 text-blue-900 border border-blue-200 shadow-sm animate-fadeIn text-blue-400 hover:text-red-500 hover:bg-blue-200 rounded-full p-0.5 transition
//                             "
//                             onClick={() => removeBe(id)}
//                           >
//                             {/* Appel de la fonction "Smart Label" */}
//                             {getSmartLabel(id)}
//                             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="red" className="w-4 h-4">
//                               <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
//                             </svg>
//                           </span>
//                     ))}
//                 </div>
//             )}
//           </div>

//         </div>

//         <AnalysisTable
//            title={`Répartition par catégorie (${year})`}
//            categories={categories}
//            isExpandable={true}
//            expandedCategory={expandedCategory}
//            onToggleCategory={setExpandedCategory}
//            operations={operations}
//            loadingOps={loadingOps}
//            onDeleteOperation={handleDelete}
//         />

//       </div>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Notification from "../components/Notification";
import AnalysisTable from "../components/AnalysisTable";
import BudgetEntityDropdown from "../components/BudgetEntityDropdown";
import DateRangePicker from "../components/DateRangePicker";
import CategorizeButton from "../components/CategorizeButton";

export default function AnalyseDetailPage() {
  const { year } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [isCategorizing, setIsCategorizing] = useState(false);

  const DEFAULT_CRBS = ["CRB09/INFO/INFO", "CRB14/CFA IUT/BUT INFO"];

  // Données
  const [budgetEntities, setBudgetEntities] = useState([]);
  const [categories, setCategories] = useState([]);

  // États d'interaction
  const [selectedBes, setSelectedBes] = useState(DEFAULT_CRBS);

  const [expandedCategory, setExpandedCategory] = useState(null);
  const [operations, setOperations] = useState([]);
  const [loadingOps, setLoadingOps] = useState(false);

  // --- Helpers ---
  const getSmartLabel = (id) => {
    const entity = budgetEntities.find((e) => e.id === id);
    if (!entity) return id;
    if (!entity.crb) return entity.ae || entity.id;
    const sameCrbCount = budgetEntities.filter(
      (e) => e.crb === entity.crb,
    ).length;
    if (sameCrbCount === 1) return entity.crb;
    const sameSoCount = budgetEntities.filter(
      (e) => e.crb === entity.crb && e.so === entity.so,
    ).length;
    if (sameSoCount === 1) return `${entity.crb} - ${entity.so}`;
    return [entity.crb, entity.so, entity.sub_so].filter(Boolean).join(" - ");
  };

  const removeBe = (id) => {
    setSelectedBes((prev) => prev.filter((item) => item !== id));
  };

  const handleResetDefaults = () => {
    setSelectedBes(DEFAULT_CRBS);
  };

  const handleYearChange = ({ year: newYear }) => {
    navigate(`/${newYear}/detail`); // On reste sur la page détail quand on change l'année
  };

  const handleCategorize = async () => {
    if (!year) return;
    setNotification("");
    setIsCategorizing(true);
    try {
      const url = `/api/v1/categorize/${encodeURIComponent(year)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Erreur back");
      setNotification("Catégorisation terminée, rechargement...");
      // Recharger la page pour voir les nouveaux résultats
      window.location.reload();
    } catch (err) {
      console.error(err);
      setNotification("Erreur lors de la catégorisation.");
    } finally {
      setIsCategorizing(false);
    }
  };

  // --- Effects ---

  // 1. Reset partiel quand l'année change (on garde les filtres par défaut si besoin, ou on reset)
  useEffect(() => {
    setExpandedCategory(null);
    setOperations([]);
    // Note: On ne vide pas selectedBes ici pour garder la sélection utilisateur si on change d'année
    setBudgetEntities([]);
  }, [year]);

  // 2. Fetch Data
  useEffect(() => {
    if (!year) return;
    setLoading(true);

    const params = new URLSearchParams();
    selectedBes.forEach((id) => params.append("be", id));

    fetch(`/api/v1/analyse/${year}/detail?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur réseau");
        return res.json();
      })
      .then((data) => {
        setCategories(data.analyse?.categories || []);
        setBudgetEntities((prev) => {
          if (prev.length === 0) return data.budget_entities || [];
          return prev;
        });
      })
      .catch((err) => {
        console.error(err);
        setNotification("Impossible de charger les données détaillées.");
      })
      .finally(() => setLoading(false));
  }, [year, selectedBes]);

  // 3. Fetch Operations
  useEffect(() => {
    if (!expandedCategory) return;
    fetchOperations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandedCategory, selectedBes]);

  const fetchOperations = async () => {
    if (!expandedCategory) return;
    setLoadingOps(true);
    setOperations([]);
    try {
      const params = new URLSearchParams();
      selectedBes.forEach((id) => params.append("be", id));
      const url = `/api/v1/analyse/${year}/detail/${encodeURIComponent(expandedCategory)}?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Erreur fetch ops");
      const data = await res.json();
      setOperations(data.operations || []);
    } catch (err) {
      console.error(err);
      setNotification("Erreur chargement des opérations.");
    } finally {
      setLoadingOps(false);
    }
  };

  const handleDelete = async (opId) => {
    if (!window.confirm("Confirmer la suppression ?")) return;
    try {
      const res = await fetch(`/api/v1/delete/operation/${opId}`);
      if (!res.ok) throw new Error("Erreur suppression");
      setOperations((prev) => prev.filter((o) => o.id !== opId));
      setNotification("Opération supprimée.");
      setTimeout(() => setNotification(null), 2000);
    } catch (err) {
      setNotification("Erreur suppression.");
    }
  };

  // --- RENDER ---
  if (loading && budgetEntities.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-3"></div>
          <p className="text-slate-500 font-medium">
            Chargement des détails...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-6 md:p-10">
      {/* --- HEADER IDENTIQUE HOME --- */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        <div>
          <DateRangePicker year={year} onChange={handleYearChange} />
        </div>
        <div>
          <CategorizeButton
            onCategorize={handleCategorize}
            loading={isCategorizing}
          />
        </div>
      </div>

      {notification && (
        <div className="max-w-7xl mx-auto mb-8 animate-fade-in-down">
          <Notification message={notification} />
        </div>
      )}

      {/* --- CONTENU --- */}
      <div className="max-w-7xl mx-auto">
        {/* Navigation Breadcrumb / Retour */}
        <div className="mb-6">
          <Link
            to={`/${year}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Retour à la vue d'ensemble
          </Link>
        </div>

        {/* --- ZONE DE FILTRES --- */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 mb-8 transition-shadow hover:shadow-md">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Colonne Gauche: Dropdown */}
            <div className="w-full lg:w-80 flex-shrink-0">
              <label className="block text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                <svg
                  className="w-4 h-4 text-indigo-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                Filtrer par Entité
              </label>
              <BudgetEntityDropdown
                entities={budgetEntities}
                selectedIds={selectedBes}
                onChange={setSelectedBes}
              />
            </div>

            {/* Colonne Droite: Tags Sélectionnés */}
            <div className="flex-1 lg:border-l lg:border-slate-100 lg:pl-8 pt-4 lg:pt-0">
              {/* Header de section avec le bouton RESET */}
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Filtres actifs
                </h4>

                {/* BOUTON RESET (Style moderne Gradient Slate) */}
                <button
                  onClick={handleResetDefaults}
                  className="
                            group relative flex items-center justify-center gap-2 px-3 py-1.5
                            text-xs font-bold tracking-wide text-white
                            bg-gradient-to-r from-slate-500 to-slate-600
                            hover:from-slate-600 hover:to-slate-700
                            rounded-full shadow-sm hover:shadow-md transition-all duration-300
                            hover:-translate-y-0.5 active:translate-y-0 active:scale-95
                        "
                  title="Remettre les filtres par défaut"
                >
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  <span>Défaut</span>
                </button>
              </div>

              {selectedBes.length === 0 ? (
                <div className="flex items-center gap-2 text-slate-400 italic text-sm bg-slate-50 p-3 rounded-lg border border-dashed border-slate-200">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Toutes les entités sont affichées (Vue Globale).
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedBes.map((id) => (
                    <span
                      key={id}
                      onClick={() => removeBe(id)}
                      className="
                                    cursor-pointer select-none inline-flex items-center gap-2 px-3 py-1.5 
                                    rounded-full text-sm font-semibold 
                                    bg-indigo-50 text-indigo-700 border border-indigo-100
                                    hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 
                                    transition-all duration-200
                                "
                    >
                      {getSmartLabel(id)}
                      <svg
                        className="w-3.5 h-3.5 opacity-60"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>{" "}
        </div>

        {/* --- TABLEAU --- */}
        <div className="animate-fadeIn">
          <AnalysisTable
            title={
              selectedBes.length > 0 ? "Détails filtrés" : "Détails globaux"
            }
            categories={categories}
            isExpandable={true}
            expandedCategory={expandedCategory}
            onToggleCategory={setExpandedCategory}
            operations={operations}
            loadingOps={loadingOps}
            onDeleteOperation={handleDelete}
          />
        </div>
      </div>
<a
  href={`/api/v1/export/missions?year=${year}`}
  className="btn"
>
  Export Missions
</a>

<a
  href={`/api/v1/export/ej?year=${year}`}
  className="btn"
>
  Export EJ
</a>



    </div>
  );
}
