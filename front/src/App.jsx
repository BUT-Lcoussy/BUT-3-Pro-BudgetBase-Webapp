import React, { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import HomePage from "./pages/HomePage";
import AnalyseDetailPage from "./pages/AnalyseDetailPage";
import UploadPage from "./pages/UploadPage";
import BurgerMenu from "./components/BurgerMenu";
import DetailRouteGuard from "./components/DetailRouteGuard";
import { AuthProvider } from "./contexts/AuthContext";
import { YearsProvider } from './contexts/YearsContext.jsx';
import RoleGuard from "./components/RoleGuard";
import LoginPage from "./pages/LoginPage";
import AdminUsersPage from "./pages/AdminUsersPage";

function App() {
  const [isBurgerOpen, setIsBurgerOpen] = useState(false);

  const location = useLocation();
  const pathSegment = location.pathname.split("/")[1];
  const currentUrlYear = /^\d{4}$/.test(pathSegment)
    ? pathSegment
    : new Date().getFullYear().toString();

  return (
    <AuthProvider>
      <YearsProvider>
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
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/users" element={
                  <RoleGuard allowedRoles={['admin']}> 
                      <AdminUsersPage />
                  </RoleGuard>
            } />
            <Route path="/" element={
              <RoleGuard>
                <Navigate to={`/${new Date().getFullYear()}`} replace />
              </RoleGuard>
            } />
            <Route path="/:year" element={
              <RoleGuard>
                <HomePage />
              </RoleGuard>
            } />
            <Route path="/:year/detail" element={
              <RoleGuard>
                <DetailRouteGuard />
              </RoleGuard>
            } />
            <Route path="/upload" element={
              <RoleGuard>
                <UploadPage />
              </RoleGuard>
            } />
          </Routes>
        </div>
      </YearsProvider>
    </AuthProvider>
  );
}

export default App;
