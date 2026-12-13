// All HTTP calls to the Spring Boot backend live in this file.
// The base URL comes from REACT_APP_API_URL so the deployed site can point at a hosted backend.
const API_BASE_URL = process.env.REACT_APP_API_URL ?? "http://localhost:8080";

// Fired when the backend answers 401; AppContext listens and logs the user out.
export const AUTH_EXPIRED_EVENT = "carhelper:auth-expired";

/** Turns raw backend / network errors into short messages a user can understand. */
function cleanErrorMessage(errorText) {
  if (!errorText) {
    return "Something went wrong. Please try again.";
  }

  const text = String(errorText);
  const lower = text.toLowerCase();

  if (text.includes("503") || lower.includes("unavailable")) {
    return "AI service is busy now. Please try again in a few minutes.";
  }

  if (lower.includes("api key")) {
    return "AI API key is missing or invalid. Please check backend settings.";
  }

  if (text.includes("429") || lower.includes("quota") || lower.includes("rate limit")) {
    return "AI request limit reached. Please try again later.";
  }

  if (lower.includes("failed to fetch") || lower.includes("load failed")) {
    return "Cannot connect to the server. Please make sure the backend is running.";
  }

  if (lower.includes("network")) {
    return "Network error. Please check your connection and try again.";
  }

  return text;
}

/** Reads the saved session token (set at login) from localStorage. */
function getToken() {
  try {
    const saved = JSON.parse(localStorage.getItem("user") || "null");
    return saved?.token || null;
  } catch (error) {
    return null;
  }
}

async function readResponse(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    return { message: text };
  }
}

/**
 * Shared fetch wrapper: adds JSON + auth headers, parses the body
 * and throws a friendly Error when the request fails.
 */
async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  let response;
  try {
    const fetchOptions = { ...options };
    delete fetchOptions.ignoreAuthError; // our own flag, not a fetch option
    response = await fetch(API_BASE_URL + path, {
      ...fetchOptions,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
  } catch (networkError) {
    throw new Error(cleanErrorMessage(networkError.message));
  }

  const data = await readResponse(response);

  if (response.status === 401 && !options.ignoreAuthError) {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }

  if (!response.ok) {
    throw new Error(cleanErrorMessage(data.message || data.error || "Request failed"));
  }

  return data;
}

// ---------- Auth ----------

export function registerUser(data) {
  return request("/api/auth/register", { method: "POST", body: JSON.stringify(data) });
}

export function loginUser(data) {
  return request("/api/auth/login", { method: "POST", body: JSON.stringify(data) });
}

export function logoutUser(userId) {
  return request(`/api/auth/logout/${userId}`, { method: "POST", ignoreAuthError: true });
}

export function resetPassword(data) {
  return request("/api/auth/reset-password", { method: "PUT", body: JSON.stringify(data) });
}

// ---------- Profile (requires login) ----------

export function getHistory(userId) {
  return request(`/api/profile/history/${userId}`);
}

/** Deletes the given history ids (pass every id to delete all). */
export function deleteHistory(userId, ids) {
  return request(`/api/profile/history/${userId}`, { method: "DELETE", body: JSON.stringify(ids) });
}

export function updateProfile(userId, data) {
  return request(`/api/profile/${userId}`, { method: "PUT", body: JSON.stringify(data) });
}

// ---------- AI features ----------

export function analyzeImage(file, userId, language) {
  const formData = new FormData();
  formData.append("file", file);
  if (userId) formData.append("userId", userId);
  if (language) formData.append("language", language);

  return request("/api/diagnosis/image", { method: "POST", body: formData });
}

export function analyzeSymptoms(data) {
  return request("/api/diagnosis/symptoms", { method: "POST", body: JSON.stringify(data) });
}

export function estimateRepairCost(data) {
  return request("/api/cost/repair", { method: "POST", body: JSON.stringify(data) });
}

export function estimateResaleValue(data) {
  return request("/api/cost/resale", { method: "POST", body: JSON.stringify(data) });
}
