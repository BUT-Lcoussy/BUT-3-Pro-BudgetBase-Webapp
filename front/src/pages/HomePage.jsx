import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import CategorizeButton from "../components/CategorizeButton";
import AnalysisTable from "../components/AnalysisTable";
import Notification from "../components/Notification";
import DateRangePicker from "../components/DateRangePicker";
import DetailButton from "../components/DetailButton";
import AnalyseGraph from "../components/AnalyseGraph";

import { useAuth } from "../contexts/AuthContext";

export default function HomePage() {
  const { authFetch } = useAuth();
  const { year } = useParams();
  const navigate = useNavigate();

  const [notification, setNotification] = useState("");
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
    if (!year) return;
    
    const checkData = async () => {
        setIsLoading(true);
        setHasAnalyzed(false);
        try {
            const url = `/api/v1/analyse/${encodeURIComponent(year)}`;
            const response = await authFetch(url);
            
            if (response.ok) {
                setHasAnalyzed(true);
            } else if (response.status === 404) {
                setHasAnalyzed(false);
            }
        } catch (e) {
            console.error("Erreur technique:", e);
            setNotification("Erreur de connexion au serveur.");
        } finally {
            setIsLoading(false);
        }
    };
    checkData();
  }, [year]);

  const handleCategorize = async () => {
    if (!year) return;
    setNotification("");
    setIsCategorizing(true);
    try {
      const url = `/api/v1/categorize/${encodeURIComponent(year)}`;
      const response = await authFetch(url);
      if (!response.ok) throw new Error("Erreur back");
      setNotification("Catégorisation terminée avec succès !");
      window.location.reload(); 
    } catch (err) {
      console.error(err);
      setNotification("Erreur lors de la catégorisation.");
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleYearChange = ({ year: newYear }) => {
    navigate(`/${newYear}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-6 md:p-10">
      
      {/* HEADER : DateRangePicker + Action */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
        
        {/* On utilise le composant ici */}
        <div>
            <DateRangePicker year={year} onChange={handleYearChange} />
        </div>

        <div>
            <CategorizeButton onCategorize={handleCategorize} loading={isCategorizing} />
        </div>
      </div>

      {notification && (
        <div className="max-w-7xl mx-auto mb-8 animate-fade-in-down">
            <Notification message={notification} />
        </div>
      )}

      {/* CONTENU PRINCIPAL */}
      <div className="max-w-7xl mx-auto">
        
        {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-medium">Chargement des données...</p>
            </div>

        ) : hasAnalyzed ? (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 animate-fadeIn">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-slate-100 pb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                             Vue d'ensemble
                        </h2>
                        <p className="text-slate-500 text-sm mt-1">Répartition globale des dépenses</p>
                    </div>
                    <DetailButton onClick={() => navigate(`/${year}/detail`)} />
                </div>
                <div className="min-h-[400px]">
                   <AnalyseGraph selectedYear={year} />
                </div>
            </div>

        ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <div className="text-slate-300 mb-4 bg-slate-50 p-4 rounded-full">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">Aucune analyse disponible</h3>
                <p className="text-slate-500 text-center max-w-md mb-6">
                    Nous n'avons trouvé aucune donnée pour l'année {year}.<br/>
                </p>
            </div>
        )}
      </div>
    </div>
  );
}