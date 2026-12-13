// Small client-side validators. Each one returns a translation key for the
// error message (see AppContext), or "" when the value is valid.
// The backend repeats the important checks, so these are for quick feedback only.

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_IMAGE_SIZE_MB = 10;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  return EMAIL_PATTERN.test(String(email).trim()) ? "" : "errEmail";
}

export function validatePassword(password) {
  return String(password).length >= MIN_PASSWORD_LENGTH ? "" : "errPassword";
}

export function validateUsername(username) {
  return String(username).trim().length >= 3 ? "" : "errUsername";
}

export function validateYear(year) {
  const value = Number(year);
  const maxYear = new Date().getFullYear() + 1;
  return Number.isInteger(value) && value >= 1980 && value <= maxYear ? "" : "errYear";
}

export function validateMileage(mileage) {
  const value = Number(mileage);
  return Number.isFinite(value) && value >= 0 && value <= 2000000 ? "" : "errMileage";
}

export function validateImage(file) {
  if (!file) return "errFileRequired";
  if (!file.type.startsWith("image/")) return "errFileType";
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) return "errFileSize";
  return "";
}

/** Runs several validators and returns the first error key found. */
export function firstError(...errors) {
  return errors.find(Boolean) || "";
}
