import React from "react";

const FileIcon = () => <span className="text-2xl">📄</span>;

export default function DropzoneArea({ getRootProps, getInputProps, isDragActive }) {
  return (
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
  );
}