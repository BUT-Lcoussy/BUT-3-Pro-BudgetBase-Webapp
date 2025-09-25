import React, { useState } from "react";
import { useDropzone } from "react-dropzone";

// Petite icône "fichier"
const FileIcon = () => <span className="text-2xl">📄</span>;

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
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      {/* Zone de drop */}
      <div
        {...getRootProps()}
        className={`w-full max-w-xl p-10 border-2 border-dashed rounded-2xl cursor-pointer text-center transition-all duration-200 ${
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-white hover:bg-gray-50"
        }`}
      >
        <input {...getInputProps()} />
        <FileIcon />
        <p className="mt-2 text-gray-600">
          {isDragActive
            ? "Déposez vos fichiers CSV ici..."
            : "Glissez-déposez vos fichiers CSV ou cliquez pour sélectionner"}
        </p>
      </div>

      {/* Notification */}
      {notification && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-green-100 text-green-700 font-medium">
          {notification}
        </div>
      )}

      {/* Liste des fichiers */}
      {files.length > 0 && (
        <div className="mt-6 w-full max-w-xl bg-white shadow-md rounded-xl p-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Fichiers prêts :</h3>
          <ul className="list-disc list-inside text-gray-600">
            {files.map((file, idx) => (
              <li key={idx}>{file.name}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Bouton Analyser */}
      <div className="mt-6">
        <button
          onClick={handleAnalyze}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition"
        >
          Analyser
        </button>
      </div>

      {/* Affichage des tableaux */}
      {tables.map((table, idx) => (
        <div
          key={idx}
          className="mt-8 w-full max-w-4xl bg-white shadow-lg rounded-xl overflow-hidden"
        >
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">{table.name}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  {Object.keys(table.data[0] || {}).map((key) => (
                    <th
                      key={key}
                      className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.data.map((row, i) => (
                  <tr key={i} className="odd:bg-white even:bg-gray-50">
                    {Object.values(row).map((value, j) => (
                      <td key={j} className="px-4 py-2 text-sm text-gray-600 border-b">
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
