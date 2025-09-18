import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import "./App.css";

// Petite icône "fichier" avec unicode 📄
const FileIcon = () => <span className="icon">📄</span>;

export default function FileUpload() {
  const [tables, setTables] = useState([]);

  const onDrop = (acceptedFiles) => {
    acceptedFiles.forEach(async (file) => {
      if (file.name.endsWith(".csv")) {
        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await fetch("http://localhost:8080/upload", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            throw new Error("Erreur lors de l'upload");
          }

          const result = await response.json();
          console.log("Données reçues du backend :", result);

          setTables((prev) => [
            ...prev,
            { name: file.name, data: result.data },
          ]);
        } catch (err) {
          console.error(err);
          alert("⚠️ Impossible d’envoyer le fichier au backend");
        }
      } else {
        alert("⚠️ Seuls les fichiers CSV sont acceptés.");
      }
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
