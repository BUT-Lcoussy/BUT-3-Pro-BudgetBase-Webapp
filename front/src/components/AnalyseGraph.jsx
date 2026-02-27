import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

import { useAuth } from "../contexts/AuthContext";

const currencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const colors = [
  "#2563eb",
  "#7c3aed",
  "#f97316",
  "#0ea5e9",
  "#14b8a6",
  "#ea580c",
  "#22d3ee",
  "#a855f7",
  "#059669",
  "#4f46e5",
  "#facc15",
  "#f43f5e",
];

const formatCurrency = (value = 0) => currencyFormatter.format(value);
const truncateLabel = (label = "") =>
  label.length > 16 ? `${label.slice(0, 16).trim()}…` : label;

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const amount = payload[0].value;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md p-3">
      <p className="text-sm font-semibold text-gray-800">{label}</p>
      <p className="text-sm text-blue-700">{formatCurrency(amount)}</p>
    </div>
  );
}

export default function AnalyseGraph({ selectedYear }) {
  const { authFetch } = useAuth();
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const cacheRef = useRef({});

  useEffect(() => {
    if (!selectedYear) return;

    if (cacheRef.current[selectedYear]) {
      setData(cacheRef.current[selectedYear]);
      setError("");
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");

    authFetch(`/api/v1/analyse/${encodeURIComponent(selectedYear)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Réponse serveur invalide");
        }
        return res.json();
      })
      .then((json) => {
        console.log(json)
        const categories = json?.analyse?.categories || [];
        const normalized = categories.map((cat) => ({
          id: cat.id ?? cat.category,
          category: cat.category,
          total: cat.total_ae || 0.0,
        }));
        cacheRef.current[selectedYear] = normalized;
        setData(normalized);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        console.error("AnalyseGraph fetch error:", err);
        setData([]);
        setError("Impossible de récupérer les données pour cette année.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [selectedYear]);

  const sortedData = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => b.total - a.total);
  }, [data]);

  const displayedData = sortedData.slice(0, 12);
  const totalAmount = sortedData.reduce((acc, entry) => acc + entry.total, 0);

  return (
    <section className="max-w-6xl mx-auto px-4 pb-12">
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
              Aperçu global
            </p>
            <h2 className="text-2xl font-semibold text-gray-800">
              Dépenses par catégorie —{" "}
              {selectedYear ? selectedYear : "année non définie"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Top {displayedData.length || 0} catégories triées par montant.
            </p>
          </div>
          <div className="bg-blue-50 rounded-2xl px-4 py-3 text-right border border-blue-100">
            <p className="text-xs text-blue-500 uppercase">Total dépensé</p>
            <p className="text-2xl font-semibold text-blue-700">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        {!selectedYear ? (
          <div className="h-72 flex items-center justify-center text-gray-500 text-sm">
            Sélectionnez une année pour afficher l&apos;analyse graphique.
          </div>
        ) : loading ? (
          <div className="h-72 flex items-center justify-center gap-2 text-gray-500">
            <span className="animate-spin">↻</span> Chargement du graphique...
          </div>
        ) : error ? (
          <div className="h-72 flex items-center justify-center text-red-500 text-sm">
            {error}
          </div>
        ) : displayedData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-gray-500 text-sm">
            Aucune donnée disponible pour {selectedYear}.
          </div>
        ) : (
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={displayedData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="category"
                  tickFormatter={truncateLabel}
                  angle={-12}
                  height={60}
                  textAnchor="end"
                  interval={0}
                  stroke="#94a3b8"
                />
                <YAxis
                  tickFormatter={(value) =>
                    `${Math.round(value / 1000).toLocaleString("fr-FR")} k€`
                  }
                  stroke="#94a3b8"
                />
                <Tooltip cursor={{ fill: "#eff6ff" }} content={<ChartTooltip />} />
                <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                  {displayedData.map((entry, index) => (
                    <Cell
                      key={entry.id || index}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}