import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function DateRangePicker({ year, onChange }) {
  return (
    <div className="flex gap-4 items-center my-4">
      <div>
        <label className="block text-sm font-medium mb-1">
          Choisir l'année
        </label>

        <DatePicker
          selected={year ? new Date(Number(year), 0, 1) : null}
          onChange={(date) => {
            const y = date.getFullYear();
            onChange({
              year: y.toString(),
              startDate: `01/01/${y}`,
              endDate: `31/12/${y}`,
            });
          }}
          showYearPicker
          dateFormat="yyyy"
          placeholderText="Sélectionner une année"
          minDate={new Date(2017, 0, 1)}
          maxDate={new Date()}           // limite à l'année courante
        />
      </div>
    </div>
  );
}
