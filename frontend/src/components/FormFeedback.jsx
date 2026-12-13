import React from "react";
import ReportView from "./ReportView";

/** Loading spinner, error message and AI result shown under every AI form. */
export default function FormFeedback({ loading, error, result, text }) {
  return (
    <>
      {loading && <div className="spinner" role="status" aria-label={text.loading} />}

      {error && (
        <p className="message error" role="alert">
          {text[error] || error}
        </p>
      )}

      <ReportView title={text.result} result={result} />
    </>
  );
}
