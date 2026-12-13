// Tests that AI answers are cleaned and displayed correctly.
import { render, screen } from "@testing-library/react";
import { AppProvider } from "../context/AppContext";
import ReportView from "./ReportView";

function renderReport(result) {
  return render(
    <AppProvider>
      <ReportView title="Result" result={result} />
    </AppProvider>
  );
}

test("shows nothing when there is no result", () => {
  const { container } = renderReport("");
  expect(container).toBeEmptyDOMElement();
});

test("removes markdown symbols from text answers", () => {
  renderReport("**Problem Summary:** Weak ### battery");
  const text = screen.getByText(/Problem Summary/);
  expect(text.textContent).not.toMatch(/[*#]/);
  expect(text.textContent).toMatch(/Weak\s+battery/);
});

test("shows each field of an image diagnosis report", () => {
  renderReport({
    issueName: "Check Engine Light",
    detectedProblems: "Engine fault",
    repairSuggestion: "Visit a workshop",
    estimatedCost: "SAR 300",
    aiDisclaimer: "AI estimate only"
  });
  expect(screen.getByRole("heading", { name: "Check Engine Light" })).toBeInTheDocument();
  expect(screen.getByText("Detected Problems")).toBeInTheDocument();
  expect(screen.getByText("SAR 300")).toBeInTheDocument();
});
