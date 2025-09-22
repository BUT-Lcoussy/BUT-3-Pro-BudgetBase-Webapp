import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import "./App.css";

// Petite icône "fichier" avec unicode 📄
const FileIcon = () => <span className="icon">📄</span>;

export default function FileUpload() {
  const [tables, setTables] = useState([]);

  const onDrop = (acceptedFiles) => {
    const formData = new FormData();

    // Trier les fichiers et les ajouter au FormData
    acceptedFiles.forEach((file) => {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        alert("⚠️ Seuls les fichiers CSV sont acceptés.");
        return;
      }

      if (file.name.toLowerCase().includes("ej")) {
        formData.append("ej", file);
      } else {
        formData.append("missions", file);
      }
    });

    // S’il n’y a aucun fichier valide, on ne fait rien
    if (formData.has("missions") === false && formData.has("ej") === false) {
      return;
    }

    // 🔹 Un seul fetch pour tous les fichiers
    fetch("http://localhost:8080/upload", {
      method: "POST",
      body: formData,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Erreur lors de l'upload");

        const result = await response.json();
        console.log("Données reçues du backend :", result);

        // Ajouter les fichiers et leur résultat dans l'état
        const newTables = [];
        if (formData.has("missions")) {
          newTables.push({ name: "missions.csv", data: result.links || result.data });
        }
        if (formData.has("ej")) {
          newTables.push({ name: "ej.csv", data: result.links || result.data });
        }

        setTables((prev) => [...prev, ...newTables]);
      })
      .catch((err) => {
        console.error(err);
        alert("⚠️ Impossible d’envoyer les fichiers au backend");
      });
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
            ? "Déposez vos fichiers CSV ici..."
            : "Glissez-déposez des fichiers CSV ou cliquez pour les sélectionner"}
        </p>
      </div>

      {/* Affichage des tableaux */}
      {tables.map((table, idx) => (
        <div key={idx} className="table-container-wrapper">
          <div className="table-container">
            <h2>{table.name}</h2>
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
          </div>
        </div>
      ))}
    </div>
  );
}
