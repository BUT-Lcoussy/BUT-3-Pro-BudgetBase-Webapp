import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import "./App.css";

// Petite icône "fichier"
const FileIcon = () => <span className="icon">📄</span>;

// Fonction robuste pour décoder du Base64 → UTF-8
const decodeBase64ToText = (b64) => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
};

export default function FileUpload() {
  const [files, setFiles] = useState([]);
  const [tables, setTables] = useState([]);
  const [notification, setNotification] = useState(null);

  // === GESTION DU DROP ===
  const onDrop = async (acceptedFiles) => {
    // Filtrer uniquement les CSV
    const csvFiles = acceptedFiles.filter((file) =>
      file.name.toLowerCase().endsWith(".csv")
    );

    if (csvFiles.length !== acceptedFiles.length) {
      alert("⚠️ Seuls les fichiers CSV sont autorisés.");
    }

    if (csvFiles.length === 0) return;

    setFiles((prevFiles) => [...prevFiles, ...csvFiles]);

    // Création du FormData pour upload
    const formData = new FormData();
    csvFiles.forEach((file) => {
      if (file.name.toLowerCase().includes("ej")) {
        formData.append("ej", file);
      } else {
        formData.append("mission", file);
      }
    });

    try {
      const response = await fetch("http://localhost:8080/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Erreur lors de l’upload");
      const result = await response.json();
      console.log("✅ Upload réussi :", result);

      // Afficher notification succès
      setNotification("✅ Fichiers importés avec succès !");
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error(err);
      alert("⚠️ Impossible d’envoyer les fichiers au backend");
    }
  };

  // === BOUTON ANALYSER ===
  const handleAnalyze = async () => {
    if (files.length === 0) {
      alert("⚠️ Aucun fichier sélectionné.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/categorize");
      if (!response.ok) throw new Error("Erreur lors de l’analyse");

      const result = await response.json();
      console.log("📊 Résultats de l’analyse :", result);

      const newTables = [];

      // Décodage Base64 → CSV
      if (result.mission_file_with_category) {
        const missionCsv = decodeBase64ToText(result.mission_file_with_category);
        newTables.push({
          name: "Mission avec catégories",
          data: parseCsv(missionCsv),
        });
      }
      if (result.ej_file_with_category) {
        const ejCsv = decodeBase64ToText(result.ej_file_with_category);
        newTables.push({
          name: "EJ avec catégories",
          data: parseCsv(ejCsv),
        });
      }

      setTables(newTables);
    } catch (err) {
      console.error(err);
      alert("⚠️ Erreur lors de l’analyse");
    }
  };

  // === PARSEUR CSV SIMPLE ===
  const parseCsv = (csvString) => {
    const [headerLine, ...lines] = csvString.trim().split("\n");
    const headers = headerLine.split(";").map((h) => h.trim());
    return lines.map((line) => {
      const values = line.split(";");
      const row = {};
      headers.forEach((h, i) => {
        row[h] = values[i] || "";
      });
      return row;
    });
  };

  // Dropzone acceptant uniquement les CSV
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    multiple: true,
  });

  return (
    <div className="page-wrapper">
      {/* Zone de drop */}
      <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
        <input {...getInputProps()} />
        <FileIcon />
        <p className={isDragActive ? "active" : ""}>
          {isDragActive
            ? "Déposez vos fichiers CSV ici..."
            : "Glissez-déposez vos fichiers CSV ou cliquez pour sélectionner"}
        </p>
      </div>

      {/* Notification */}
      {notification && <div className="notification">{notification}</div>}

      {/* Liste des fichiers sélectionnés */}
      {files.length > 0 && (
        <div className="file-list">
          <h3>Fichiers prêts :</h3>
          <ul>
            {files.map((file, idx) => (
              <li key={idx}>{file.name}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Bouton toujours visible */}
      <div className="analyze-btn-wrapper">
        <button onClick={handleAnalyze}>Analyser</button>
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
