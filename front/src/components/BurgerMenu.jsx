import React from "react";
import { Link } from "react-router-dom";
import { useYears } from "../contexts/YearsContext";
import { useAuth } from "../contexts/AuthContext";

export default function BurgerMenu({ open, onClose, selectedDate }) {  
  const { user } = useAuth();
  const { availableYears } = useYears();
  const hasData = availableYears.includes(selectedDate);

return (
  <>
    <div
      className={`fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      onClick={onClose}
    />

    <div
      className={`fixed top-0 right-0 z-50 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${open ? "translate-x-0" : "translate-x-full"}`}
    >
      <div className="p-6 h-full flex flex-col">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
            Menu
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {/* Lien ACCUEIL (Toujours actif) */}
          <MenuItem
            to={`/${selectedDate}`}
            onClick={onClose}
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            }
            label="Vue d'ensemble"
          />

          {/* Lien DÉTAIL (Désactivé si pas de données) */}
          {hasData ? (
            <MenuItem
              to={`/${selectedDate}/detail`}
              onClick={onClose}
              icon={
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              }
              label="Détail des opérations"
            />
          ) : (
            <div className="group px-4 py-3 cursor-not-allowed opacity-90">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100">
                <svg
                  className="w-5 h-5 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>

                <div className="flex flex-col">
                  <span className="font-medium text-sm text-red-900">
                    Détail des opérations
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-red-600">
                    Pas de données
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="my-4 border-t border-slate-100"></div>

          <MenuItem
            to="/upload"
            onClick={onClose}
            icon={
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            }
            label="Importer des fichiers"
          />
          {user && user.role === "admin" && (
            <>
              <div className="my-4 border-t border-slate-100"></div>
              <MenuItem
                to="/admin/users"
                onClick={onClose}
                icon={
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
                  />
                }
                label="Administration"
              />
            </>
          )}
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center">
            © {new Date().getFullYear()} Budget Base
          </p>
        </div>
      </div>
    </div>
  </>
);
}

function MenuItem({ to, icon, label, onClick }) {
    return (
        <Link
            to={to}
            onClick={onClick}
            className="group flex items-center gap-4 px-4 py-3 rounded-xl text-slate-600 font-medium transition-all duration-200 hover:bg-slate-50 hover:text-indigo-600"
        >
            <svg className="w-6 h-6 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {icon}
            </svg>
            {label}
        </Link>
    );
}