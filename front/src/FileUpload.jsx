import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import "./App.css";

// Petite icône "fichier" avec unicode 📄
const FileIcon = () => <span className="icon">📄</span>;

export default function FileUpload() {
  const [files, setFiles] = useState([]);
  const [tables, setTables] = useState([]);

  const onDrop = (acceptedFiles) => {
    setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
  };

  const handleAnalyze = () => {
    if (files.length === 0) {
      alert("⚠️ Aucun fichier sélectionné.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => {
      if (file.name.toLowerCase().includes("ej")) {
        formData.append("ej", file);
      } else {
        formData.append("missions", file);
      }
    });

    fetch("http://localhost:8080/upload", {
      method: "POST",
      body: formData,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Erreur lors de l'upload");

        const result = await response.json();
        console.log("Données reçues du backend :", result);

        // Exemple : le backend renvoie { data: [ ... ] }
        const newTables = [];
        if (result.data) {
          newTables.push({
            name: "Résultats",
            data: result.data,
            summary: computeSummary(result.data),
          });
        }

        setTables(newTables);
      })
      .catch((err) => {
        console.error(err);
        alert("⚠️ Impossible d’envoyer les fichiers au backend");
      });
  };

  // === Fonction qui fait le total par Predicted_Categorie ===
  const computeSummary = (rows) => {
    const summary = {};
    rows.forEach((row) => {
      const categorie = row["Predicted_Categorie"] || "Non défini";
      const montant = parseFloat(
        String(row["MontantAE"] || "0").replace(",", ".")
      );
      if (!isNaN(montant)) {
        summary[categorie] = (summary[categorie] || 0) + montant;
      }
    });

    // Transforme en tableau exploitable
    return Object.entries(summary).map(([categorie, total]) => ({
      Predicted_Categorie: categorie,
      Total_MontantAE: total.toFixed(2),
    }));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="page-wrapper">
      {/* Zone de drop */}
      <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
        <input {...getInputProps()} />
        <FileIcon />
        <p className={isDragActive ? "active" : ""}>
          {isDragActive
            ? "Déposez vos fichiers ici..."
            : "Glissez-déposez vos fichiers CSV/XLSX ou cliquez pour sélectionner"}
        </p>
      </div>

      {/* Liste des fichiers sélectionnés */}
      {files.length > 0 && (
        <div className="file-list">
          <h3>Fichiers prêts à être analysés :</h3>
          <ul>
            {files.map((file, idx) => (
              <li key={idx}>{file.name}</li>
            ))}
          </ul>
          <button onClick={handleAnalyze}>Analyser</button>
        </div>
      )}

      {/* Affichage des tableaux */}
      {tables.map((table, idx) => (
        <div key={idx} className="table-container-wrapper">
          <div className="table-container">
            <h2>{table.name}</h2>
            {/* Tableau complet */}
            <table>
              <thead>
                <tr>
                  {Object.keys(table.data[0] || {}).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.data.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((value, j) => (
                      <td key={j}>{String(value)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tableau de synthèse */}
            <h2>📊 Synthèse par catégorie</h2>
            <table>
              <thead>
                <tr>
                  <th>Predicted_Categorie</th>
                  <th>Total MontantAE</th>
                </tr>
              </thead>
              <tbody>
                {table.summary.map((row, i) => (
                  <tr key={i}>
                    <td>{row.Predicted_Categorie}</td>
                    <td>{row.Total_MontantAE}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
