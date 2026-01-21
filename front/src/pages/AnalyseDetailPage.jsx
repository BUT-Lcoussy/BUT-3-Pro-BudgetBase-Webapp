import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Notification from "../components/Notification";
import AnalysisTable from "../components/AnalysisTable";
import BudgetEntityDropdown from "../components/BudgetEntityDropdown";

export default function AnalyseDetailPage() {
  const { year } = useParams();
  
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const [budgetEntities, setBudgetEntities] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [selectedBes, setSelectedBes] = useState([]); 
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [operations, setOperations] = useState([]);
  const [loadingOps, setLoadingOps] = useState(false);

  // --- LOGIQUE D'AFFICHAGE INTELLIGENT ---
  const getSmartLabel = (id) => {
    const entity = budgetEntities.find(e => e.id === id);
    if (!entity) return id;

    // Si pas de CRB, on affiche l'AE ou l'ID
    if (!entity.crb) return entity.ae || entity.id;

    // 1. On cherche s'il y a d'autres entités avec le même CRB
    const sameCrbCount = budgetEntities.filter(e => e.crb === entity.crb).length;
    if (sameCrbCount === 1) return entity.crb; // CRB Unique -> "CRB09"

    // 2. Si doublon CRB, on regarde le couple CRB + SO
    const sameSoCount = budgetEntities.filter(e => e.crb === entity.crb && e.so === entity.so).length;
    if (sameSoCount === 1) return `${entity.crb} - ${entity.so}`; // CRB+SO Unique -> "CRB09 - SO1"

    // 3. Sinon on affiche tout -> "CRB09 - SO1 - SubSO2"
    return [entity.crb, entity.so, entity.sub_so].filter(Boolean).join(" - ");
  };

  const removeBe = (id) => {
      setSelectedBes(prev => prev.filter(item => item !== id));
  };

  useEffect(() => {
    setSelectedBes(['CRB09/INFO/INFO','CRB14/CFA IUT/BUT INFO']);
    setExpandedCategory(null);
    setOperations([]);
    setBudgetEntities([]);
  }, [year]);

  useEffect(() => {
    if (!year) return;
    setLoading(true);

    const params = new URLSearchParams();
    selectedBes.forEach(id => params.append("be", id));

    const url = `/api/v1/analyse/${year}/detail?${params.toString()}`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur réseau");
        return res.json();
      })
      .then((data) => {
        setCategories(data.analyse?.categories || []);
        setBudgetEntities(prev => {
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
      selectedBes.forEach(id => params.append("be", id));
      
      const url = `/api/v1/analyse/${year}/detail/${encodeURIComponent(expandedCategory)}?${params.toString()}`;
      console.log(url)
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
      setOperations((prev) => prev.filter(o => o.id !== opId));
      setNotification("Opération supprimée.");
      setTimeout(() => setNotification(null), 2000);
    } catch (err) {
      setNotification("Erreur suppression.");
    }
  };

  if (loading && budgetEntities.length === 0) return <div className="p-10 text-center">Chargement...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
           <h1 className="text-3xl font-bold text-gray-800">Détail des opérations budgétaires de {year}</h1>
           <Link to={`/${year}`} className="px-4 py-2 bg-white border rounded-full shadow hover:bg-gray-50 transition text-gray-700">
             ← Retour au menu
           </Link>
        </div>

        {notification && <div className="mb-4"><Notification message={notification} /></div>}

        {/* ZONE DE FILTRES */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8 border border-gray-100 flex flex-col md:flex-row gap-6">
          
          {/* Colonne Gauche : Le Dropdown */}
          <div className="w-full md:w-72 flex-shrink-0">
             <label className="block text-sm font-semibold text-gray-700 mb-2">Filtrer par Entité</label>
             <BudgetEntityDropdown 
                entities={budgetEntities}
                selectedIds={selectedBes}
                onChange={setSelectedBes}
             />
          </div>

          {/* Colonne Droite : Texte d'aide OU Liste des Chips */}
          <div className="flex-1 pt-0 md:pt-7"> 
            {selectedBes.length === 0 ? (
                // CAS 1 : Pas de sélection -> Texte d'aide
                <div className="h-full flex items-center text-sm text-gray-500 italic border border-transparent px-2">
                    Sélectionnez une ou plusieurs entités pour filtrer les résultats ci-dessous.
                    Laisser vide sélectionne tout par défaut.
                </div>
            ) : (
                // CAS 2 : Sélection active -> Affichage des "chips"
                <div className="flex flex-wrap gap-2">
                    {selectedBes.map((id) => (
                         <span
                            key={id}
                            className="
                              select-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
                              bg-blue-100 text-blue-900 border border-blue-200 shadow-sm animate-fadeIn text-blue-400 hover:text-red-500 hover:bg-blue-200 rounded-full p-0.5 transition
                            "
                            onClick={() => removeBe(id)}
                          >
                            {/* Appel de la fonction "Smart Label" */}
                            {getSmartLabel(id)}
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="red" className="w-4 h-4">
                              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                            </svg>
                          </span>
                    ))}
                </div>
            )}
          </div>

        </div>

        <AnalysisTable 
           title={`Répartition par catégorie (${year})`}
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
  );
}