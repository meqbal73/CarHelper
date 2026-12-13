import React from "react";
import { estimateResaleValue } from "../api/api";
import { useApp } from "../context/AppContext";
import CarFields from "../components/CarFields";
import FormFeedback from "../components/FormFeedback";
import useAiForm from "../hooks/useAiForm";
import { firstError, validateMileage, validateYear } from "../utils/validation";

/** Estimate a fair resale price from the car details, mileage and condition. */
export default function ResaleValueCalculator() {
  const { text, user, language } = useApp();
  const { form, update, result, error, loading, send } = useAiForm({
    brand: "",
    model: "",
    year: "",
    mileage: "",
    condition: "standard",
    mechanicalProblems: ""
  });

  function submit(event) {
    event.preventDefault();
    send(firstError(validateYear(form.year), validateMileage(form.mileage)), () =>
      estimateResaleValue({
        ...form,
        userId: user?.id,
        year: Number(form.year),
        mileage: Number(form.mileage),
        language
      })
    );
  }

  return (
    <main className="container narrow">
      <section className="panel">
        <h1>{text.resaleValue}</h1>

        <form onSubmit={submit} className="grid-form">
          <CarFields form={form} update={update} text={text} />

          <input
            type="number"
            min="0"
            placeholder={text.mileage}
            aria-label={text.mileage}
            value={form.mileage}
            onChange={(e) => update("mileage", e.target.value)}
            required
          />

          <select
            aria-label={text.condition}
            value={form.condition}
            onChange={(e) => update("condition", e.target.value)}
          >
            <option value="standard">{text.standard}</option>
            <option value="half full">{text.halfFull}</option>
            <option value="full">{text.full}</option>
          </select>

          <textarea
            placeholder={text.mechanicalProblems}
            aria-label={text.mechanicalProblems}
            value={form.mechanicalProblems}
            onChange={(e) => update("mechanicalProblems", e.target.value)}
          />

          <button className="main-button full" disabled={loading} aria-busy={loading}>
            {loading ? text.loading : text.submit}
          </button>
        </form>

        <FormFeedback loading={loading} error={error} result={result} text={text} />
      </section>
    </main>
  );
}
