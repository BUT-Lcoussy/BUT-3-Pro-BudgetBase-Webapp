import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function ComparaisonGraph({
  currentYearData,
  previousYearData,
  year,
}) {
  const [dataKey, setDataKey] = useState("total_ae");
  const previousYear = String(Number(year) - 1);

  const mergedData = useMemo(() => {
    const map = {};

    currentYearData.forEach((item) => {
      map[item.category] = {
        category: item.category,
        [year]: item[dataKey],
        [previousYear]: 0,
      };
    });

    previousYearData.forEach((item) => {
      if (!map[item.category]) {
        map[item.category] = {
          category: item.category,
          [year]: 0,
          [previousYear]: item[dataKey],
        };
      } else {
        map[item.category][previousYear] = item[dataKey];
      }
    });

    return Object.values(map);
  }, [currentYearData, previousYearData, dataKey, year]);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Sélecteur */}
      <div className="flex gap-3 items-center">
        <span>Comparer selon :</span>
        <select
          className="border px-2 py-1 rounded"
          value={dataKey}
          onChange={(e) => setDataKey(e.target.value)}
        >
          <option value="total_ae">Total AE</option>
          <option value="operation_nb">Nombre d'opérations</option>
        </select>
      </div>

      {/* Graphique */}
      <div style={{ width: "100%", height: 400 }}>
        <ResponsiveContainer>
          <BarChart data={mergedData}>
            <XAxis dataKey="category" angle={-30} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={year} fill="#8884d8" name={`Année ${year}`} />
            <Bar dataKey={previousYear} fill="#82ca9d" name={`Année ${previousYear}`} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
