import React, { useState } from "react";
import { Link } from "react-router-dom";
import AnalyzeButton from "../components/AnalyseButton";
import DataTable from "../components/DataTable";

// Fonction robuste pour décoder du Base64 → UTF-8
const decodeBase64ToText = (b64) => {
  console.log("🔹 decodeBase64ToText called");
  if (!b64) {
    console.warn("Base64 vide ou undefined");
    return "";
  }
  try {
    console.log("Base64 reçu :", b64);
    const binary = atob(b64); // transforme Base64 en chaîne binaire
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const text = new TextDecoder("utf-8").decode(bytes); // UTF-8
    console.log("Texte décodé :", text);
    return text;
  } catch (err) {
    console.error("Erreur lors du décodage Base64 :", err);
    return "";
  }
};

export default function HomePage() {
  const [tables, setTables] = useState([]);

  // === PARSEUR CSV SIMPLE ===
  const parseCsv = (csvString) => {
    console.log("🔹 parseCsv called");
    if (!csvString) {
      console.warn("CSV vide ou undefined");
      return [];
    }

    // Support Windows et Unix pour les sauts de ligne
    const lines = csvString.trim().split(/\r?\n/);
    console.log("Lignes du CSV :", lines);

    if (lines.length === 0) return [];

    const headers = lines[0].split(";").map((h) => h.trim());
    console.log("En-têtes :", headers);

    const rows = lines.slice(1).map((line) => {
      const values = line.split(";").map((v) => v.trim());
      const row = {};
      headers.forEach((h, i) => {
        row[h] = values[i] || "";
      });
      return row;
    });

    console.log("Rows parsées :", rows);
    return rows;
  };

  // === BOUTON ANALYSER ===
  const handleAnalyze = async () => {
    console.log("🔹 handleAnalyze called");

    try {
      const response = await fetch("http://localhost:8080/categorize");
      console.log("Fetch OK, status :", response.status);

      if (!response.ok) {
        console.error("Erreur fetch:", response.status, response.statusText);
        return;
      }

      const result = await response.json();
      console.log("📊 Résultats de l’analyse brute :", result);

      const newTables = [];

      if (result.categories_with_sum) {
        console.log("🔹 categories_with_sum existe");
        const categoriesCsv = decodeBase64ToText(result.categories_with_sum);
        const parsedData = parseCsv(categoriesCsv);

        newTables.push({
          name: "Catégories avec les sommes des montants",
          data: parsedData,
        });
      } else {
        console.warn("Aucun résultat categories_with_sum reçu");
      }

      setTables(newTables);
      console.log("Tables mises à jour :", newTables);
    } catch (err) {
      console.error("Erreur lors de l’analyse :", err);
      alert("Erreur lors de l’analyse");
    }
  };

  return (
    <div className="flex flex-col items-center mt-6">
      <AnalyzeButton onAnalyze={handleAnalyze} />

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
