import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import DropzoneArea from "../components/DropzoneArea";
import FileList from "../components/FileList";
import Notification from "../components/Notification";

export default function UploadPage() {
  const [files, setFiles] = useState([]);
  const [notification, setNotification] = useState(null);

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

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: true,
  });

  return (
    <div className="flex flex-col items-center">
      <DropzoneArea
        getRootProps={getRootProps}
        getInputProps={getInputProps}
        isDragActive={isDragActive}
      />

      {notification && <Notification message={notification} />}

      {files.length > 0 && <FileList files={files} />}

      <Link
        to="/"
        className="mt-6 px-6 py-3 bg-gray-600 text-white rounded-xl shadow hover:bg-gray-700 transition"
      >
        Retour
      </Link>
    </div>
  );
}
