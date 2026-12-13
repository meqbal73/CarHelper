import React from "react";
import { analyzeSymptoms } from "../api/api";
import { useApp } from "../context/AppContext";
import CarFields from "../components/CarFields";
import FormFeedback from "../components/FormFeedback";
import useAiForm from "../hooks/useAiForm";
import { validateYear } from "../utils/validation";

/** Describe the car's symptoms in words and get an AI explanation. */
export default function SymptomDescription() {
  const { text, user, language } = useApp();
  const { form, update, result, error, loading, send } = useAiForm({
    brand: "",
    model: "",
    year: "",
    symptoms: ""
  });

  function submit(event) {
    event.preventDefault();
    send(validateYear(form.year), () =>
      analyzeSymptoms({ ...form, userId: user?.id, year: Number(form.year), language })
    );
  }

  return (
    <main className="container narrow">
      <section className="panel">
        <h1>{text.problemAnalysis}</h1>

        <form onSubmit={submit} className="grid-form">
          <CarFields form={form} update={update} text={text} />

          <textarea
            placeholder={text.describeSymptoms}
            aria-label={text.describeSymptoms}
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
