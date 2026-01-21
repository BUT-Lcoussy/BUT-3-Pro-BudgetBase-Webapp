import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import CategorizeButton from "../components/CategorizeButton";
import AnalysisTable from "../components/AnalysisTable";
import Notification from "../components/Notification";
import DateRangePicker from "../components/DateRangePicker";
import DetailButton from "../components/DetailButton";
import AnalyseGraph from "../components/AnalyseGraph";

export default function HomePage() {
  const { year } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [notification, setNotification] = useState("");
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleYearChange = (newDateObj) => {
    navigate(`/${newDateObj.year}`);
  };

  useEffect(() => {
    setCategories([]);
    setHasAnalyzed(false);
    setNotification("");
  }, [year]);

  const handleAnalyze = async () => {
    if (!year) return;
    setNotification("");
    setCategories([]);
    setHasAnalyzed(false);

    try {
      const url = `/api/v1/analyse/${encodeURIComponent(year)}`;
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
    if (!year) return;
    setNotification("");
    setIsCategorizing(true);
    try {
      const url = `/api/v1/categorize/${encodeURIComponent(year)}`;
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
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center gap-6 justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
                <DateRangePicker year={year} onChange={handleYearChange} />
                
                <button
                    onClick={() => navigate(`/${new Date().getFullYear()}`)}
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
                <div className="flex justify-end mb-2 mt-6">
                    <DetailButton onClick={() => navigate(`/${year}/detail`)} />
                </div>

                <AnalysisTable 
                    title={`Synthèse des opérations budgétaires de ${year}`}
                    categories={categories}
                    isExpandable={false} 
                />
            </div>
        )}
      </div>

        {/* Graphique dynamique */}
        <AnalyseGraph selectedYear={year} />
        
    </div>
  );
}