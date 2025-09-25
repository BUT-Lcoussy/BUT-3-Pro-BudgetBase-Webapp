import React from "react";

export default function FileList({ files }) {
  return (
    <div className="mt-6 w-full max-w-xl bg-white shadow-md rounded-xl p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-2">Fichiers prêts :</h3>
      <ul className="list-disc list-inside text-gray-600">
        {files.map((file, idx) => (
          <li key={idx}>{file.name}</li>
        ))}
      </ul>
    </div>
  );
}
