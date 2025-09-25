import React from "react";

export default function Notification({ message }) {
  return (
    <div className="mt-4 px-4 py-2 rounded-lg bg-green-100 text-green-700 font-medium">
      {message}
    </div>
  );
}
