import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import DataTable from "../components/DataTable";
import DateRangePicker from "../components/DateRangePicker";
import Notification from "../components/Notification";

// 🔹 Decode Base64 → UTF-8
const decodeBase64ToText = (b64) => {
  if (!b64) return "";
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder("utf-8").decode(bytes);
  } catch (err) {
    console.error("Erreur Base64:", err);
    return "";
  }
};

// 🔹 Parse CSV (séparateur ;)
const parseCsv = (csvString) => {
  if (!csvString) return [];
  const lines = csvString.trim().split(/\r?\n/);
  if (lines.length === 0) return [];

  const headers = lines[0].split(";").map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const values = line.split(";").map((v) => v.trim());
    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] || "";
    });
    return row;
  });

  // Supprimer les lignes complètement vides
  return rows.filter((row) => Object.values(row).some((v) => v !== ""));
};

export default function HomePage() {
  const [tables, setTables] = useState([]);
  const [dates, setDates] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [notification, setNotification] = useState("");

  // 🔹 Charger les dates disponibles au montage
  useEffect(() => {
    fetch("http://localhost:8080/dates")
      .then((res) => res.json())
      .then((data) => {
        const sortedDates = data.dates || [];
        const minDate = sortedDates[0] || "";
        const maxDate = sortedDates[sortedDates.length - 1] || "";
        setDates(sortedDates);
        setDateRange({
          startDate: minDate,
          endDate: maxDate,
        });
      })
      .catch((err) => console.error("Erreur fetch dates :", err));
  }, []);

  // 🔹 Analyser les données selon la plage de dates
  const handleAnalyze = async () => {
    console.log("🔹 Bouton Analyser cliqué, dateRange =", dateRange);
    try {
      const query = new URLSearchParams(dateRange).toString();
      const url = `http://localhost:8080/categorize?${query}`;
      console.log("🔹 URL appelée :", url);

      const response = await fetch(url);
      console.log("🔹 Status réponse :", response.status);

      if (!response.ok) {
        console.error("Erreur fetch:", response.status, response.statusText);
        setNotification("Il n'y a pas de données dans cet intervalle de date.");
        return;
      }

      const result = await response.json();
      console.log("🔹 Résultat JSON :", result.categories_with_sum);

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

      // 🔹 Notification si aucune donnée
      if (
        !newTables[0] ||
        !newTables[0].data ||
        newTables[0].data.length === 0
      ) {
        setNotification(
          "Aucune donnée disponible pour l’intervalle de dates sélectionné."
        );
      } else {
        setNotification(""); // clear si on a des données
      }
    } catch (err) {
      console.error("Erreur lors de l’analyse :", err);
      setNotification("Erreur lors de l’analyse côté client.");
    }
  };

  return (
    <div className="flex flex-col items-center mt-6">
      <DateRangePicker
        dates={dates}
        startDate={dateRange.startDate}
        endDate={dateRange.endDate}
        onChange={setDateRange}
      />

      <AnalyzeButton onAnalyze={handleAnalyze} />

      {notification && <Notification message={notification} />}

      <Link
        to="/upload"
        className="mt-4 px-6 py-3 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition"
      >
        Upload
      </Link>

      {tables.map((table, idx) => (
        <DataTable key={idx} table={table} />
      ))}
    </div>
  );
}
