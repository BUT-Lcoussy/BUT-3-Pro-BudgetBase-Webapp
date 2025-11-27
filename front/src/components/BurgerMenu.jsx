import React, { useEffect } from "react";
import { Link } from "react-router-dom";

export default function BurgerMenu({ open, onClose, selectedDate }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 z-40"
      />

      {/* panel slide-in */}
      <aside className="fixed right-0 top-0 h-full w-80 bg-white shadow-lg z-50 transform transition-transform">
        <div className="p-4 flex items-center justify-between border-b">
          <h3 className="text-lg font-semibold">Menu</h3>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded">
            ✕
          </button>
        </div>

        <nav className="p-4 flex flex-col gap-3">
          <Link to="/" onClick={onClose} className="px-4 py-2 rounded-full border">Home</Link>
          <Link to="/upload" onClick={onClose} className="px-4 py-2 rounded-full border">Ajouter un Fichier</Link>
          <Link to={`/${selectedDate}/detail`} onClick={onClose} className="px-4 py-2 rounded-full border">Menu Entités Budgétaires</Link>
        </nav>
      </aside>
    </>
  );
}
