import React, { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom"; // Ajout de useLocation

import HomePage from "./pages/HomePage";
import AnalyseDetailPage from "./pages/AnalyseDetailPage";
import UploadPage from "./pages/UploadPage";
import BurgerMenu from "./components/BurgerMenu";

function App() {
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);
  
  const location = useLocation();
  const pathSegment = location.pathname.split("/")[1];
  const currentUrlYear = /^\d{4}$/.test(pathSegment) 
    ? pathSegment 
    : new Date().getFullYear().toString();

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <button
        onClick={() => setIsBurgerOpen(true)}
        aria-label="Menu"
        className="
          fixed top-4 right-4 
          z-50 
          p-2 rounded-full border bg-white shadow-lg
          hover:bg-gray-100 transition
        "
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* --- MENU BURGER GLOBAL --- */}
      <BurgerMenu open={isBurgerOpen} onClose={() => setIsBurgerOpen(false)} selectedDate={currentUrlYear}/>

      {/* --- ROUTES --- */}
      <Routes>
        <Route path="/" element={<Navigate to={`/${new Date().getFullYear()}`} replace />} />
        <Route path="/:year" element={<HomePage />} />
        <Route path="/:year/detail" element={<AnalyseDetailPage />} />        
        <Route path="/upload" element={<UploadPage />} />
      </Routes>

    </div>
  );
}

export default App;