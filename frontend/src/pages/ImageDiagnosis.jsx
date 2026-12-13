import React, { useState } from "react";
import { analyzeImage } from "../api/api";
import { useApp } from "../context/AppContext";
import ReportView from "../components/ReportView";
import { validateImage } from "../utils/validation";

/** Upload a photo of a warning light / damage and get an AI report. */
export default function ImageDiagnosis() {
  const { text, user, language } = useApp();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [message, setMessage] = useState("");

  function chooseFile(event) {
    const selected = event.target.files[0] || null;
    const error = selected ? validateImage(selected) : "";
    setMessage(error ? text[error] : "");
    setFile(error ? null : selected);
  }

  async function submit(event) {
    event.preventDefault();

    const error = validateImage(file);
    if (error) {
      setMessage(text[error]);
      return;
    }

    setLoading(true);
    setMessage("");
    setReport(null);

    try {
      const data = await analyzeImage(file, user?.id, language);
      setReport(data);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container narrow">
      <section className="panel">
        <h1>{text.imageDiagnosis}</h1>

        <form onSubmit={submit} className="stack-form" noValidate>
          <label htmlFor="car-image" className="field-label">
            {text.chooseImage}
          </label>
          <input id="car-image" type="file" accept="image/*" onChange={chooseFile} />

          <button className="main-button" disabled={loading} aria-busy={loading}>
            {loading ? text.loading : text.analyze}
          </button>
        </form>

        {loading && <div className="spinner" role="status" aria-label={text.loading} />}

        {message && (
          <p className="message error" role="alert">
            {message}
          </p>
        )}

        <ReportView title={report?.issueName || text.result} result={report} />
      </section>
    </main>
  );
}
