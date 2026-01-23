import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import Notification from "../components/Notification";

import { useAuth } from "../contexts/AuthContext";

export default function UploadPage() {
  const { authFetch } = useAuth();
  const [files, setFiles] = useState([]); // Tableau d'objets { id, file, type }
  const [notification, setNotification] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Fonction de tri automatique à l'ajout
  const onDrop = useCallback((acceptedFiles) => {
    // 1. On ne garde que les CSV (sécurité supplémentaire en plus du dropzone accept)
    const csvFiles = acceptedFiles.filter((file) =>
      file.name.toLowerCase().endsWith(".csv")
    );

    if (csvFiles.length !== acceptedFiles.length) {
      alert("⚠️ Certains fichiers ignorés car ce ne sont pas des CSV.");
    }

    // 2. On prépare les objets fichiers avec détection du type
    const newFiles = csvFiles.map((file) => {
      // LOGIQUE DE DÉTECTION : Si le nom contient "ej" => Type EJ, sinon => Mission
      const isEj = file.name.toLowerCase().includes("ej");
      return {
        id: crypto.randomUUID(),
        file,
        type: isEj ? "ej" : "mission",
      };
    });

    // 3. On ajoute sans doublons (basé sur le nom)
    setFiles((prev) => {
      const prevNames = new Set(prev.map((p) => p.file.name));
      const filteredNew = newFiles.filter((nf) => !prevNames.has(nf.file.name));
      return [...prev, ...filteredNew];
    });
  }, []);

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    setNotification(null);

    const formData = new FormData();
    
    // On dispatch dans les bonnes clés du FormData selon le type détecté
    files.forEach(({ file, type }) => {
      formData.append(type, file);
    });

    try {
      const response = await authFetch("/api/v1/upload", {
        method: "POST",
        body: formData,
        headers: {"noContent-Type":true}
      });

      if (!response.ok) throw new Error("Erreur technique lors de l'upload");
      
      const result = await response.json();
      console.log("Upload réussi", result);
      
      setNotification("✅ Importation réussie !");
      setFiles([]); // Reset
      
    } catch (err) {
      console.error(err);
      setNotification("⚠️ Une erreur est survenue pendant l'envoi.");
    } finally {
      setUploading(false);
    }
  };

  // Configuration de la Dropzone unique
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: true,
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        
        {/* --- HEADER --- */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/"
            className="p-2 bg-white border border-gray-200 rounded-full text-gray-600 hover:bg-gray-100 transition shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Charger des fichiers</h1>
        </div>

        {notification && <div className="mb-6"><Notification message={notification} /></div>}

        {/* --- ZONE DE DÉPÔT UNIQUE --- */}
        <div
          {...getRootProps()}
          className={`
            flex flex-col items-center justify-center p-12 mb-8
            border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300
            h-64 text-center group
            ${isDragActive 
                ? "border-blue-500 bg-blue-50 scale-[1.01] shadow-lg" 
                : "border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50 hover:shadow-md"
            }
          `}
        >
          <input {...getInputProps()} />
          
          <div className="mb-4 p-4 rounded-full bg-blue-50 text-blue-500 group-hover:bg-blue-100 group-hover:scale-110 transition-transform duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
          </div>

          <p className="text-gray-700 font-medium text-xl mb-2">
            Glisser-déposer vos fichiers ici
          </p>
          <p className="text-gray-400 text-sm">
            Fichiers EJ et Mission acceptés
          </p>
        </div>

        {/* --- LISTE DES FICHIERS --- */}
        {files.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-semibold text-gray-700">Fichiers prêts ({files.length}) :</h3>
                 <button onClick={() => setFiles([])} className="text-sm text-red-400 hover:text-red-600 hover:underline">
                    Tout supprimer
                 </button>
            </div>

            <ul className="space-y-3">
              {files.map((item) => (
                <li key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group hover:border-gray-300 transition">
                  <div className="flex items-center gap-4 overflow-hidden">
                    {/* Badge Type Détecté */}
                    <span className={`
                      text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shrink-0
                      ${item.type === 'ej' 
                          ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                          : 'bg-green-100 text-green-700 border border-green-200'}
                    `}>
                      {item.type}
                    </span>
                    
                    {/* Nom du fichier */}
                    <span className="text-gray-700 font-medium truncate" title={item.file.name}>
                      {item.file.name}
                    </span>
                  </div>

                  {/* Bouton Supprimer */}
                  <button 
                    onClick={() => removeFile(item.id)}
                    className="ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition shrink-0"
                    title="Retirer ce fichier"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>

            {/* --- ACTION BAR --- */}
            <div className="flex justify-end mt-6 pt-4 border-t border-gray-100">
               <button
                 onClick={handleUpload}
                 disabled={uploading}
                 className={`
                   px-6 py-3 rounded-xl font-semibold shadow-lg transition-all flex items-center gap-2
                   ${uploading 
                      ? "bg-gray-400 text-white cursor-not-allowed" 
                      : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200 active:scale-95"
                   }
                 `}
               >
                 {uploading ? (
                   <>
                     <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                     Envoi en cours...
                   </>
                 ) : (
                   <>
                     <span>Envoyer {files.length} fichier(s)</span>
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                       <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                     </svg>
                   </>
                 )}
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}