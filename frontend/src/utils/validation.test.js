// Unit tests for the form validators.
import {
  firstError,
  validateEmail,
  validateImage,
  validateMileage,
  validatePassword,
  validateUsername,
  validateYear
} from "./validation";

test("email must look like an address", () => {
  expect(validateEmail("user@example.com")).toBe("");
  expect(validateEmail("user@example")).toBe("errEmail");
  expect(validateEmail("not an email")).toBe("errEmail");
});

test("password needs at least 8 characters", () => {
  expect(validatePassword("12345678")).toBe("");
  expect(validatePassword("1234567")).toBe("errPassword");
});

test("username needs at least 3 characters", () => {
  expect(validateUsername("abc")).toBe("");
  expect(validateUsername("  a ")).toBe("errUsername");
});

test("year must be between 1980 and next year", () => {
  const nextYear = new Date().getFullYear() + 1;
  expect(validateYear(2020)).toBe("");
  expect(validateYear(nextYear)).toBe("");
  expect(validateYear(1970)).toBe("errYear");
  expect(validateYear(nextYear + 1)).toBe("errYear");
  expect(validateYear("abc")).toBe("errYear");
});

test("mileage must be a positive number", () => {
  expect(validateMileage(0)).toBe("");
  expect(validateMileage(150000)).toBe("");
  expect(validateMileage(-5)).toBe("errMileage");
});

test("image must be an image file under 10 MB", () => {
  expect(validateImage(null)).toBe("errFileRequired");
  expect(validateImage({ type: "application/pdf", size: 100 })).toBe("errFileType");
  expect(validateImage({ type: "image/png", size: 11 * 1024 * 1024 })).toBe("errFileSize");
  expect(validateImage({ type: "image/jpeg", size: 2000 })).toBe("");
});

test("firstError returns the first problem found", () => {
  expect(firstError("", "errYear", "errMileage")).toBe("errYear");
  expect(firstError("", "")).toBe("");
});
