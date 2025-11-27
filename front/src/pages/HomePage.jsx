import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import CategorizeButton from "../components/CategorizeButton";
import AnalysisTable from "../components/AnalysisTable";
import Notification from "../components/Notification";
import DateRangePicker from "../components/DateRangePicker";
import DetailButton from "../components/DetailButton";
import AnalyseGraph from "../components/AnalyseGraph";   // ⬅️ Ajout

export default function HomePage({ year, setYear }) {
  const [categories, setCategories] = useState([]);
  const [localYear, setLocalYear] = useState(year);
  const [notification, setNotification] = useState("");
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const navigate = useNavigate();

  useEffect(() => { setLocalYear(year); }, [year]);
  useEffect(() => { setYear(localYear); }, [localYear, setYear]);

  const handleAnalyze = async () => {
    if (!localYear) {
      setNotification("Veuillez sélectionner une année.");
      return;
    }
    setNotification("");
    setCategories([]);
    setHasAnalyzed(false);

try {
      const url = `/api/v1/analyse/${encodeURIComponent(localYear)}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        setNotification("Aucune donnée ou erreur serveur.");
        return;
      }

      const result = await response.json();

      if (result.analyse && result.analyse.categories) {
        setCategories(result.analyse.categories);
        setHasAnalyzed(true);
      } else {
        setNotification("Format de réponse inattendu.");
      }

      if (result.analyse && result.analyse.categories.length === 0) {
        setNotification("Aucune catégorie trouvée pour cette année.");
      }

    } catch (err) {
      console.error("Erreur analyse :", err);
      setNotification("Erreur technique lors de l'analyse.");
    }
  };

  const handleCategorize = async () => {
    if (!localYear) return;
    setNotification("");
    setIsCategorizing(true);
    try {
      const url = `/api/v1/categorize/${encodeURIComponent(localYear)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Erreur back");
      setNotification("Catégorisation terminée avec succès !");
    } catch (err) {
      console.error(err);
      setNotification("Erreur lors de la catégorisation.");
    } finally {
      setIsCategorizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center gap-6 justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
                <DateRangePicker year={localYear} onChange={(obj) => setLocalYear(obj.year)} />
                <button
                    onClick={() => setLocalYear(new Date().getFullYear().toString())}
                    className="text-sm px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-full transition text-gray-700"
                >
                    Année courante
                </button>
            </div>
            
            <div className="flex gap-4">
                <AnalyzeButton onAnalyze={handleAnalyze} />
                <CategorizeButton onCategorize={handleCategorize} loading={isCategorizing} />
            </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-12">
        {notification && <Notification message={notification} />}

        {hasAnalyzed && (
            <div className="relative animate-fadeIn">
                {/* Bouton pour aller au détail, positionné au dessus du tableau */}
                <div className="flex justify-end mb-2 mt-6">
                    <DetailButton onClick={() => navigate(`/${localYear}/detail`)} />
                </div>

                {/* Utilisation du tableau en mode NON EXTENSIBLE */}
                <AnalysisTable 
                    title={`Synthèse des opérations budgétaires de ${localYear}`}
                    categories={categories}
                    isExpandable={false} 
                />
            </div>
        )}
      </div>

        {/* Graphique dynamique */}
        <AnalyseGraph selectedYear={selectedYear} />
        
    </div>
  );
}