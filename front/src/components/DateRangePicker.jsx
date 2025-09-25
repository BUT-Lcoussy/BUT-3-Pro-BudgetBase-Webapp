import React from "react";
import DatePicker from "react-datepicker";
import { format, parse } from "date-fns";
import "react-datepicker/dist/react-datepicker.css";

export default function DateRangePicker({ startDate, endDate, onChange }) {
  const parseDateString = (d) =>
    d ? parse(d, "dd/MM/yyyy", new Date()) : null;

  return (
    <div className="flex gap-4 items-center my-4">
      <div>
        <label className="block text-sm font-medium mb-1">Date début</label>
        <DatePicker
          selected={parseDateString(startDate)}
          onChange={(date) =>
            onChange({ startDate: format(date, "dd/MM/yyyy"), endDate })
          }
          dateFormat="dd/MM/yyyy"
          placeholderText="JJ/MM/AAAA"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Date fin</label>
        <DatePicker
          selected={parseDateString(endDate)}
          onChange={(date) =>
            onChange({ startDate, endDate: format(date, "dd/MM/yyyy") })
          }
          dateFormat="dd/MM/yyyy"
          placeholderText="JJ/MM/AAAA"
        />
      </div>
    </div>
  );
}
