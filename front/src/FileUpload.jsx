import React, { useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import "./App.css";

const FileIcon = () => <span className="icon">📄</span>;

// Décodage Base64 → UTF-8
const decodeBase64ToText = (b64) => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
};

// Parseur CSV simple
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

export default function FileUpload() {
  const [files, setFiles] = useState([]);
  const [tables, setTables] = useState([]);
  const [notification, setNotification] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);

  // === Récupérer toutes les dates depuis /date ===
  useEffect(() => {
    const fetchDates = async () => {
      try {
        const response = await fetch("http://localhost:8080/date");
        if (!response.ok) throw new Error("Erreur récupération dates");
        const data = await response.json();
        setAvailableDates(data.dates || []);
      } catch (err) {
        console.error(err);
        alert("⚠️ Impossible de récupérer les dates");
      }
    };
    fetchDates();
  }, []);

  // === Gestion du dropzone ===
  const onDrop = async (acceptedFiles) => {
    const csvFiles = acceptedFiles.filter((file) =>
      file.name.toLowerCase().endsWith(".csv")
    );
    if (csvFiles.length !== acceptedFiles.length) {
      alert("⚠️ Seuls les fichiers CSV sont autorisés.");
    }
    if (csvFiles.length === 0) return;

    setFiles((prev) => [...prev, ...csvFiles]);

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
      await response.json();
      setNotification("✅ Fichiers importés avec succès !");
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error(err);
      alert("⚠️ Impossible d’envoyer les fichiers au backend");
    }
  };

  // === Bouton analyser ===
  const handleAnalyze = async () => {
    if (files.length === 0) {
      alert("⚠️ Aucun fichier sélectionné.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/categorize");
      if (!response.ok) throw new Error("Erreur lors de l’analyse");
      const result = await response.json();

      let newTables = [];

      if (result.categories_with_sum) {
        let categoriesCsv = decodeBase64ToText(result.categories_with_sum);

        // debug : aperçu du CSV
        console.log("CSV reçu (aperçu) :", categoriesCsv.slice(0, 500));

        let parsedData = parseCsv(categoriesCsv);

        // --- Filtrage par intervalle choisi ---
        if (startDate && endDate) {
          const start = new Date(startDate);
          const end = new Date(endDate);
          start.setHours(0, 0, 0, 0);
          end.setHours(23, 59, 59, 999); // inclure toute la journée finale

          parsedData = parsedData.filter((row, rowIndex) => {
            const listeStr = row["liste_de_dates"] || "";

            // Nettoyage complet : {}, ", espaces, etc.
            const datesRaw = listeStr
              .replace(/[{}]/g, "")
              .split(",")
              .map((s) => s.replace(/"/g, "").trim())
              .filter(Boolean);

            // debug
            console.log(`Ligne ${rowIndex} - dates trouvées:`, datesRaw);

            return datesRaw.some((dStr) => {
              const parts = dStr.split("/").map((s) => s.trim());
              if (parts.length !== 3) return false;

              const day = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10) - 1;
              const year = parseInt(parts[2], 10);

              if ([day, month, year].some(isNaN)) return false;

              const d = new Date(year, month, day);
              d.setHours(0, 0, 0, 0);

              return d >= start && d <= end;
            });
          });
        }

        console.log("Nombre de lignes après filtrage :", parsedData.length);

        newTables.push({
          name: "Résultats analyse",
          data: parsedData,
        });
      }

      setTables(newTables);
    } catch (err) {
      console.error(err);
      alert("⚠️ Erreur lors de l’analyse");
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: true,
  });

  return (
    <div className="page-wrapper">
      <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
        <input {...getInputProps()} />
        <FileIcon />
        <p className={isDragActive ? "active" : ""}>
          {isDragActive
            ? "Déposez vos fichiers CSV ici..."
            : "Glissez-déposez vos fichiers CSV ou cliquez pour sélectionner"}
        </p>
      </div>

      {notification && <div className="notification">{notification}</div>}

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

      {/* Filtre temporel */}
      <div className="time-filter">
        <label>
          Début :
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>
          Fin :
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
      </div>

      <div className="analyze-btn-wrapper">
        <button onClick={handleAnalyze}>Analyser</button>
      </div>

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
