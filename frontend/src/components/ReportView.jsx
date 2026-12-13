import React from "react";
import { useApp } from "../context/AppContext";

/**
 * Removes the markdown symbols (#, *, ---) that AI models sometimes add,
 * turns escaped "\n" into real line breaks and fixes "S A R" -> "SAR".
 */
function cleanText(value) {
  if (!value) {
    return "";
  }

  return String(value)
    .replace(/\\n/g, "\n")
    .replace(/#{1,3}/g, "")
    .replace(/\*/g, "")
    .replace(/---/g, "")
    .replace(/S A R/g, "SAR")
    .trim();
}

/**
 * Converts the different shapes the backend can return into either
 *  - a diagnostic object (image analysis), or
 *  - a plain string (text features).
 */
function normalizeResult(value) {
  if (typeof value === "string") {
    return cleanText(value);
  }

  if (value.issueName || value.detectedProblems || value.repairSuggestion || value.estimatedCost || value.aiDisclaimer) {
    return {
      type: "diagnostic",
      issueName: cleanText(value.issueName),
      detectedProblems: cleanText(value.detectedProblems),
      repairSuggestion: cleanText(value.repairSuggestion),
      estimatedCost: cleanText(value.estimatedCost),
      aiDisclaimer: cleanText(value.aiDisclaimer)
    };
  }

  const text = value.result || value.message || value.resultText;
  return cleanText(text || JSON.stringify(value, null, 2));
}

// Section titles the AI uses in text answers; each one starts on a new paragraph.
const SECTION_TITLES = [
  "Estimated Price:",
  "Estimated Repair Cost:",
  "Condition Summary:",
  "Problem Summary:",
  "Main Reasons:",
  "Possible Causes:",
  "Urgency:",
  "Advice:",
  "Recommendation:"
];

/** Puts every section and numbered item of a text answer on its own line. */
function formatText(text) {
  let formatted = text;

  SECTION_TITLES.forEach((title) => {
    formatted = formatted.replace(title, `\n\n${title}`);
  });

  return formatted
    .replace(/\s(\d)\.\s/g, "\n$1. ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Displays an AI result: a structured report for images, formatted text otherwise. */
export default function ReportView({ title, result }) {
  const { text } = useApp();

  if (!result) {
    return null;
  }

  const content = normalizeResult(result);

  if (typeof content === "object") {
    // Image diagnosis report: one heading per field that the AI filled in.
    const sections = [
      [text.detectedProblems, content.detectedProblems],
      [text.repairSuggestion, content.repairSuggestion],
      [text.estimatedCost, content.estimatedCost],
      [text.aiDisclaimer, content.aiDisclaimer]
    ];

    return (
      <section className="report-box" aria-live="polite">
        <h2>{content.issueName || title}</h2>

        {sections
          .filter(([, body]) => body)
          .map(([heading, body]) => (
            <React.Fragment key={heading}>
              <h3>{heading}</h3>
              <p className="report-text">{body}</p>
            </React.Fragment>
          ))}
      </section>
    );
  }

  return (
    <section className="report-box" aria-live="polite">
      <h2>{title}</h2>
      <p className="report-text">{formatText(content)}</p>
    </section>
  );
}
