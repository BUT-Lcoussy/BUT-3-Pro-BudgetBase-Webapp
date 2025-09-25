import React, { useState } from "react";
import { useDropzone } from "react-dropzone";

// Petite icône "fichier"
const FileIcon = () => <span className="text-4xl text-gray-400 mb-3">📄</span>;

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
    const csvFiles = acceptedFiles.filter((file) =>
      file.name.toLowerCase().endsWith(".csv")
    );

    if (csvFiles.length !== acceptedFiles.length) {
      alert("⚠️ Seuls les fichiers CSV sont autorisés.");
    }

    if (csvFiles.length === 0) return;

    setFiles((prevFiles) => [...prevFiles, ...csvFiles]);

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

      setNotification("✅ Fichiers importés avec succès !");
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error(err);
      alert("⚠️ Impossible d’envoyer les fichiers au backend");
    }
  };

  // === BOUTON ANALYSER ===
  const handleAnalyze = async () => {
    // if (files.length === 0) {
    //   alert("⚠️ Aucun fichier sélectionné.");
    //   return;
    // }

    try {
      const response = await fetch("http://localhost:8080/categorize");
      if (!response.ok) throw new Error("Erreur lors de l’analyse");

      const result = await response.json();
      console.log("📊 Résultats de l’analyse :", result);

      const newTables = [];

      if (result.categories_with_sum) {
        const categoriesCsv = decodeBase64ToText(result.categories_with_sum);
        newTables.push({
          name: "Catégories avec les sommes des montants",
          data: parseCsv(categoriesCsv),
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

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: true,
  });

  return (
    <div className="min-h-screen bg-gray-100 p-6">
       {/* Titre principal */}
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        Import de fichiers CSV
      </h1>
      
      {/* Notification */}
      {notification && (
        <div className="mb-4 p-3 rounded-lg bg-green-100 text-green-800 font-semibold text-center shadow">
          {notification}
        </div>
      )}

      {/* Zone de drop */}
      <div
        {...getRootProps()}
        className={`flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl cursor-pointer shadow-md transition ${
          isDragActive
            ? "border-blue-500 bg-blue-50 animate-pulse"
            : "border-gray-300 bg-white hover:bg-gray-50"
        }`}
      >
        <input {...getInputProps()} />
        <FileIcon />
        <p
          className={`text-lg ${
            isDragActive ? "text-blue-600 font-semibold" : "text-gray-600"
          }`}
        >
          {isDragActive
            ? "Déposez vos fichiers CSV ici..."
            : "Glissez-déposez vos fichiers CSV ou cliquez pour sélectionner"}
        </p>
      </div>

      {/* Liste des fichiers sélectionnés */}
      {files.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Fichiers prêts :
          </h3>
          <ul className="space-y-1 text-gray-700 text-sm">
            {files.map((file, idx) => (
              <li key={idx} className="flex items-center">
                📄 <span className="ml-2">{file.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bouton Analyser */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={handleAnalyze}
          className="px-6 py-2 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition shadow"
        >
          Analyser
        </button>
      </div>

      {/* Affichage des tableaux */}
      {tables.map((table, idx) => (
        <div
          key={idx}
          className="mt-10 flex justify-center"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-4xl">
            <h2 className="text-xl font-bold mb-6 text-blue-600 border-b pb-2">
              {table.name}
            </h2>
            <table className="w-full border-collapse text-sm rounded-lg overflow-hidden">
              <thead className="bg-blue-600 text-white">
                <tr>
                  {Object.keys(table.data[0] || {}).map((key) => (
                    <th
                      key={key}
                      className="px-4 py-3 border border-blue-500 text-left font-semibold"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.data.map((row, i) => (
                  <tr
                    key={i}
                    className="odd:bg-gray-50 even:bg-white hover:bg-blue-50 transition-colors"
                  >
                    {Object.values(row).map((value, j) => (
                      <td
                        key={j}
                        className="px-4 py-2 border border-gray-200 text-gray-700 font-medium"
                      >
                        {String(value)}
                      </td>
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
