import { useState } from "react";

/**
 * Shared state for the AI text forms: field values, loading flag, result and error.
 * `send` validates first, then calls the API function and stores the answer.
 */
export default function useAiForm(initialForm) {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(name, value) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function send(validationError, apiCall) {
    setResult("");
    setError(validationError || "");
    if (validationError) return;

    setLoading(true);
    try {
      const data = await apiCall();
      // Endpoints return either a plain string or { result: "..." }.
      setResult(data?.result || data?.message || data?.resultText || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return { form, update, result, error, loading, send };
}
