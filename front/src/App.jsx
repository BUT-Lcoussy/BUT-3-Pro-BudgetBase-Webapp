import React, { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import { useYears } from "./contexts/YearsContext";
import HomePage from "./pages/HomePage";
import AnalyseDetailPage from "./pages/AnalyseDetailPage";
import UploadPage from "./pages/UploadPage";
import BurgerMenu from "./components/BurgerMenu";
import DetailRouteGuard from "./components/DetailRouteGuard";

function App() {
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);
  const { availableYears } = useYears();

  const location = useLocation();
  const pathSegment = location.pathname.split("/")[1];
  const currentUrlYear = /^\d{4}$/.test(pathSegment)
    ? pathSegment
    : new Date().getFullYear().toString();

  // let menuYear = new Date().getFullYear().toString();

  // if (/^\d{4}$/.test(pathSegment)) {
  //     // Si l'URL a une année
  //     if (availableYears.includes(pathSegment)) {
  //         // Et qu'elle est valide (a des données), on l'utilise
  //         menuYear = pathSegment;
  //     } else if (availableYears.length > 0) {
  //         // Si l'URL est invalide (ex: 2026 sans données), on pointe vers la plus récente dispo
  //         // availableYears est trié DESC par le back (2025, 2024...)
  //         menuYear = availableYears[0]; 
  //     }
  // } else if (availableYears.length > 0) {
  //     // Si pas d'année dans URL, on prend la plus récente dispo par défaut
  //     menuYear = availableYears[0];
  // }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <button
        onClick={() => setIsBurgerOpen(true)}
        aria-label="Menu"
        className="
          fixed top-6 right-6 z-50 
          p-3 rounded-full 
          bg-gradient-to-r from-indigo-600 to-violet-600
          text-white
          shadow-lg shadow-indigo-200
          hover:shadow-xl hover:shadow-indigo-300
          hover:-translate-y-0.5 hover:scale-105
          transition-all duration-300 ease-out
          group
        "
      >
        <svg
          className="w-7 h-7 transition-transform duration-200 group-hover:scale-110"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {/* Nouveau tracé plus moderne avec coins arrondis */}
          <path
            className="origin-center transition-transform duration-300 group-hover:scale-x-90"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            d="M4 8h16M4 16h10"
          />
        </svg>
      </button>
      
      {/* --- MENU BURGER GLOBAL --- */}
      <BurgerMenu 
        open={isBurgerOpen} 
        onClose={() => setIsBurgerOpen(false)} 
        selectedDate={currentUrlYear}
      />

      {/* --- ROUTES --- */}
      <Routes>
        <Route path="/" element={<Navigate to={`/${new Date().getFullYear()}`} replace />} />
        <Route path="/:year" element={<HomePage />} />
        <Route path="/:year/detail" element={<DetailRouteGuard />} />
        <Route path="/upload" element={<UploadPage />} />
      </Routes>
    </div>
  );
}

export default App;
