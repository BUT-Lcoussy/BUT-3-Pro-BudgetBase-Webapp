// src/components/RoleGuard.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// allowedRoles est un tableau. Ex: ['admin', 'manager']
// Si laissé vide, on vérifie juste que l'user est connecté
export default function RoleGuard({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  const location = useLocation();

  // 1. Pas connecté
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Connecté mais mauvais rôle
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirection vers une page "Non autorisé" ou l'accueil
    return <Navigate to="/" replace />; 
  }

  return children;
}