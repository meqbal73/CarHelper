import React from "react";
import { estimateRepairCost } from "../api/api";
import { useApp } from "../context/AppContext";
import CarFields from "../components/CarFields";
import FormFeedback from "../components/FormFeedback";
import useAiForm from "../hooks/useAiForm";
import { validateYear } from "../utils/validation";

/** Estimate repair cost in SAR by repair type (engine, paint, electrical, general). */
export default function RepairCostEstimator() {
  const { text, user, language } = useApp();
  const { form, update, result, error, loading, send } = useAiForm({
    brand: "",
    model: "",
    year: "",
    repairType: "general",
    symptoms: ""
  });

  function submit(event) {
    event.preventDefault();
    send(validateYear(form.year), () =>
      estimateRepairCost({ ...form, userId: user?.id, year: Number(form.year), language })
    );
  }

  return (
    <main className="container narrow">
      <section className="panel">
        <h1>{text.repairCost}</h1>

        <form onSubmit={submit} className="grid-form">
          <CarFields form={form} update={update} text={text} />

          <select
            aria-label={text.repairType}
            value={form.repairType}
            onChange={(e) => update("repairType", e.target.value)}
          >
            <option value="engine">{text.engine}</option>
            <option value="paint">{text.paintBody}</option>
            <option value="electrical">{text.electrical}</option>
            <option value="general">{text.general}</option>
          </select>

          <textarea
            placeholder={text.symptoms}
            aria-label={text.symptoms}
            value={form.symptoms}
            onChange={(e) => update("symptoms", e.target.value)}
            required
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
