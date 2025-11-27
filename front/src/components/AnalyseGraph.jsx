import React, { useEffect, useState } from "react";
import ComparaisonGraph from "./ComparaisonGraph";

export default function AnalyseGraph({ selectedYear }) {
  const [currentData, setCurrentData] = useState(null);
  const [previousData, setPreviousData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [prevYearError, setPrevYearError] = useState("");
  const [showGraph, setShowGraph] = useState(false);   // ⬅️ Nouveau

  useEffect(() => {
    if (!selectedYear) return;

    // Si on change d'année → on cache le graphique jusqu'à ce que l’utilisateur reclique
    setShowGraph(false);

    const fetchData = async (year) => {
      const res = await fetch(`/api/v1/fetch_analyse?year=${year}`);
      if (!res.ok) return null;
      const json = await res.json();
      return json.categories || null;
    };

    const load = async () => {
      setLoading(true);
      setPrevYearError("");

      const prevYear = String(Number(selectedYear) - 1);

      const [dataN, dataN1] = await Promise.all([
        fetchData(selectedYear),
        fetchData(prevYear),
      ]);

      setCurrentData(dataN);
      setPreviousData(dataN1);

      if (!dataN1 || dataN1.length === 0) {
        setPrevYearError(
          `Il n'existe aucune donnée pour l'année ${prevYear}. Veuillez ajouter les données correspondantes dans la base.`
        );
      }

      setLoading(false);
    };

    load();
  }, [selectedYear]);

  if (!selectedYear) return null;

  // loading
  if (loading)
    return (
      <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
        Chargement...
      </div>
    );

  // Pas de données pour l'année N
  if (!currentData || currentData.length === 0)
    return (
      <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
        Aucune donnée disponible pour l’année {selectedYear}.
      </div>
    );

  return (
    <div className="mt-6 bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4">
        Comparaison {selectedYear} / {Number(selectedYear) - 1}
      </h2>

      {/* Bouton pour afficher le graphique */}
      {!showGraph && (
        <button
          onClick={() => setShowGraph(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition"
        >
          Afficher le graphique
        </button>
      )}

      {/* Message année N-1 absente */}
      {prevYearError && showGraph && (
        <div className="mt-4 mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded text-yellow-800">
          {prevYearError}
        </div>
      )}

      {/* Graphique affiché seulement après clic */}
      {showGraph && (
        <ComparaisonGraph
          currentYearData={currentData}
          previousYearData={previousData}
          year={selectedYear}
        />
      )}
    </div>
  );
}
