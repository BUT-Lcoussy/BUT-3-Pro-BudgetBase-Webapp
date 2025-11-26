import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import DropzoneArea from "../components/DropzoneArea";
import FileList from "../components/FileList";
import Notification from "../components/Notification";

export default function UploadPage() {
  const [files, setFiles] = useState([]);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false); // 👈 loader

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

    setLoading(true); // 👈 activation du loader

    try {
      const response = await fetch("/api/v1/upload", {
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
    } finally {
      setLoading(false); // 👈 désactivation du loader
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: true,
    disabled: loading, // 👈 Empêche l'action pendant un upload
  });

  return (
    <div className="relative flex flex-col items-center">

      {/* 🔵 L'overlay loader global */}
      {loading && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col justify-center items-center z-50">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-700 font-medium">Traitement en cours...</p>
        </div>
      )}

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
