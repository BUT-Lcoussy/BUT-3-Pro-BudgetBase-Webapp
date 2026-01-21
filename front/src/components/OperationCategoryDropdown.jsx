import React, { useState, useRef, useEffect } from "react";

export default function OperationCategoryDropdown({
  categories,
  currentCategory,
  operationId,
  onCategoryUpdated, // callback vers AnalysisTable
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = async (newCategory) => {
    setIsOpen(false);
    if (newCategory === currentCategory) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/operation/${operationId}/category`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ category: newCategory }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update category: ${res.status}`);
      }

      // Met à jour le parent
      if (onCategoryUpdated) onCategoryUpdated(newCategory);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la mise à jour de la catégorie");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`text-xs px-2 py-1 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 ${
          loading ? "opacity-50 cursor-not-allowed" : ""
        }`}
        disabled={loading}
      >
        {loading ? "Chargement..." : "Modifier catégorie"}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect(cat);
              }}
              className={`block w-full text-left px-4 py-2 text-sm transition
                ${cat === currentCategory
                  ? "bg-blue-50 text-blue-800 font-semibold"
                  : "hover:bg-gray-50"
                }
              `}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
