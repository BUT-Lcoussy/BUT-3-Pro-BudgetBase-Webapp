import React from "react";

export default function DataTable({ table }) {
  return (
    <div className="mt-8 w-full max-w-4xl bg-white shadow-lg rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-800">{table.name}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              {Object.keys(table.data[0] || {}).map((key) => (
                <th
                  key={key}
                  className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b"
                >
                  {key}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.data.map((row, i) => (
              <tr key={i} className="odd:bg-white even:bg-gray-50">
                {Object.values(row).map((value, j) => (
                  <td key={j} className="px-4 py-2 text-sm text-gray-600 border-b">
                    {String(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
