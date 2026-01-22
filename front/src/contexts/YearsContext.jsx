import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";

const YearsContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useYears = () => useContext(YearsContext);

export const YearsProvider = ({ children }) => {
  const { authFetch } = useAuth();
  const [availableYears, setAvailableYears] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchYears = useCallback(async () => {
    try {
      const res = await authFetch("/api/v1/available-years");
      if (res.ok) {
        const data = await res.json();
        setAvailableYears(data.years || []);
      }
    } catch (err) {
      console.error("Erreur chargement années:", err);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchYears();
  }, [fetchYears]);

  const refreshYears = () => fetchYears();

  return (
    <YearsContext.Provider value={{ availableYears, loading, refreshYears }}>
      {children}
    </YearsContext.Provider>
  );
};