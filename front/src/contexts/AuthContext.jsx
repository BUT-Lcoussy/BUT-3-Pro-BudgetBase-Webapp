// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Helper pour vérifier la validité
  const isTokenValid = useCallback((tokenToTest) => {
    if (!tokenToTest) return false;
    try {
      const decoded = jwtDecode(tokenToTest);
      return decoded.exp * 1000 > Date.now();
    } catch (e) {
      return false;
    }
  }, []);

  // 1. LOGOUT STABLE
  const logout = useCallback((redirect = true) => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    if (redirect) navigate("/login");
  }, [navigate]);

  const authFetch = useCallback(async (url, options = {}) => {
    const currentToken = localStorage.getItem("token");

    if (!currentToken) {
        logout();
        throw new Error("Pas de token");
    }

    const headers = {
      ...options.headers,
      "Authorization": `Bearer ${currentToken}`,
      "Content-Type": `application/json` 
    };

    if (headers["noContent-Type"]) {
      delete headers["Content-Type"];
    };

    // AJOUT DE cache: 'no-store' ICI
    const response = await fetch(url, { 
        ...options, 
        headers,
        cache: 'no-store' // <--- C'est la clé pour éviter le 304
    });

    if (response.status === 401) {
      logout();
    }

    return response;
  }, [logout]);
  
  // 3. LOGIN STABLE (Correction de l'erreur ESLint)
  const login = useCallback(async (username, password) => {
    const res = await fetch("/api/v1/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Échec de connexion");
    }

    const data = await res.json();
    
    // On stocke le token reçu
    localStorage.setItem("token", data.token);
    setToken(data.token);
    
    // On met à jour l'utilisateur immédiatement
    try {
        const decoded = jwtDecode(data.token);
        setUser({ username: decoded.sub, role: decoded.role, email: decoded.email });
        navigate("/");
    } catch(e) {
        console.error("Erreur décodage token après login", e);
    }
  }, [navigate]); 

  // Initialisation au démarrage
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken && isTokenValid(storedToken)) {
      setToken(storedToken);
      try {
          const decoded = jwtDecode(storedToken);
          setUser({ 
            username: decoded.sub, 
            role: decoded.role, 
            email: decoded.email 
          });
      } catch(e) { logout(false); }
    } else if(storedToken) {
        // Token invalide ou expiré -> nettoyage
        logout(false);
    }
    setLoading(false);
  }, [logout, isTokenValid]);

  // 4. MEMOIZATION DU CONTEXTE (Correction finale)
  // On ne recrée l'objet que si une valeur change réellement
  const contextValue = useMemo(() => ({
    user,
    token,
    login,
    logout,
    authFetch,
    loading
  }), [user, token, login, logout, authFetch, loading]);

  return (
    <AuthContext.Provider value={contextValue}>
      {!loading && children}
    </AuthContext.Provider>
  );
};