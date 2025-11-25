import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import CategorizeButton from "../components/CategorizeButton";
import DataTable from "../components/DataTable";
import Notification from "../components/Notification";
import DateRangePicker from "../components/DateRangePicker";
import DetailButton from "../components/DetailButton";

export default function HomePage() {
  const [tables, setTables] = useState([]);
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [notification, setNotification] = useState("");
  const [isCategorizing, setIsCategorizing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/v1/dates")
      .then((res) => res.json())
      .then((data) => {
        const sorted = (data.dates || []).slice().sort();
        setYears(sorted);

        const defaultYear =
          sorted.length > 0
            ? sorted[sorted.length - 1]
            : new Date().getFullYear().toString();

        setSelectedYear(defaultYear);
      })
      .catch((err) => console.error("Erreur fetch dates :", err));
  }, []);


  const handleAnalyze = async () => {
    if (!selectedYear) {
      setNotification("Veuillez sélectionner une année.");
      return;
    }
    setNotification("");

    try {
      const url = `/api/v1/fetch_analyse?year=${encodeURIComponent(selectedYear)}`;
      const response = await fetch(url);

      if (!response.ok) {
        setNotification("Il n'y a pas de données pour cette année.");
        setTables([]);
        return;
      }

      const result = await response.json();
      const newTables = [];

      if (result.categories_with_sum) {
        const decodedCsv = decodeBase64ToText(result.categories_with_sum);
        const parsedData = parseCsv(decodedCsv);

        newTables.push({
          name: "Catégories avec les sommes des montants",
          data: parsedData,
        });
      }

      setTables(newTables);

      if (!newTables.length || !newTables[0].data.length) {
        setNotification("Aucune donnée disponible pour l’année sélectionnée.");
      }
    } catch (err) {
      console.error("Erreur lors de l’analyse :", err);
      setNotification("Erreur lors de l’analyse côté client.");
    }
  };


  const handleCategorize = async () => {
    if (!selectedYear) {
      setNotification("Veuillez sélectionner une année.");
      return;
    }

    setNotification("");
    setIsCategorizing(true);

    try {
      const url = `/api/v1/categorize?year=${encodeURIComponent(selectedYear)}`;
      const response = await fetch(url, { method: "POST" });

      if (!response.ok) {
        setNotification("Erreur lors de la catégorisation.");
        return;
      }

      setNotification("Catégorisation effectuée avec succès !");
    } catch (err) {
      console.error("Erreur :", err);
      setNotification("Erreur lors de la catégorisation côté client.");
    } finally {
      setIsCategorizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">

        <div className="flex items-center gap-6">

          <DateRangePicker
            year={selectedYear}
            onChange={(obj) => setSelectedYear(obj.year)}
          />

          <button
            onClick={() => setSelectedYear(new Date().getFullYear().toString())}
            className="px-4 py-2 rounded-full border shadow-sm hover:shadow-md transition"
          >
            Année courante
          </button>

          {/* Boutons Analyse + Catégorisation */}
          <AnalyzeButton onAnalyze={handleAnalyze} />

          <CategorizeButton
            onCategorize={handleCategorize}
            loading={isCategorizing}
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {notification && <Notification message={notification} />}

        <div className="mt-4">
          <div className="bg-white rounded-xl shadow p-4 relative">
            <div className="flex justify-end mb-2">
              <DetailButton onClick={() => navigate("/entities")} />
            </div>

            {tables.length === 0 ? (
              <div className="text-gray-500 py-12 text-center">
                Aucune table à afficher
              </div>
            ) : (
              tables.map((table, idx) => (
                <DataTable key={idx} table={table} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
