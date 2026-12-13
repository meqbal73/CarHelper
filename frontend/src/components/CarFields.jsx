import React from "react";

/**
 * Brand / model / year inputs shared by the Problem Analysis, Repair Cost
 * and Car Valuation forms.
 */
export default function CarFields({ form, update, text }) {
  const maxYear = new Date().getFullYear() + 1;

  return (
    <>
      <input
        placeholder={text.brand}
        aria-label={text.brand}
        value={form.brand}
        onChange={(e) => update("brand", e.target.value)}
        required
      />
      <input
        placeholder={text.model}
        aria-label={text.model}
        value={form.model}
        onChange={(e) => update("model", e.target.value)}
        required
      />
      <input
        type="number"
        min="1980"
        max={maxYear}
        placeholder={text.year}
        aria-label={text.year}
        value={form.year}
        onChange={(e) => update("year", e.target.value)}
        required
      />
    </>
  );
}
