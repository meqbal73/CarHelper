// Integration tests for routing and the navigation guards.
import { render, screen } from "@testing-library/react";
import "./i18n";
import App from "./App";

/** Renders the whole app at the given URL, optionally as a logged-in user. */
function renderAt(path, user = null) {
  localStorage.clear();
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  }
  window.history.pushState({}, "", path);
  return render(<App />);
}

const loggedInUser = { id: 1, username: "demo", email: "demo@example.com", token: "test-token" };

beforeEach(() => {
  // No real backend in tests: every request returns an empty list.
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve("[]") })
  );
});

test("home page shows the four AI services", async () => {
  renderAt("/");
  expect(await screen.findByText("Image Analysis")).toBeInTheDocument();
  expect(screen.getByText("Problem Analysis")).toBeInTheDocument();
  expect(screen.getByText("Car Valuation")).toBeInTheDocument();
  expect(screen.getByText("Repair Cost")).toBeInTheDocument();
});

test("guest opening a protected page is redirected to login", async () => {
  renderAt("/profile");
  expect(await screen.findByText("Welcome Back")).toBeInTheDocument();
  expect(screen.getByText("Please login to use this page.")).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("every AI tool is protected", async () => {
  for (const path of ["/image", "/symptoms", "/repair", "/resale"]) {
    const { unmount } = renderAt(path);
    expect(await screen.findByText("Welcome Back")).toBeInTheDocument();
    unmount();
  }
});

test("logged-in user can open the profile page", async () => {
  renderAt("/profile", loggedInUser);
  expect(await screen.findByText("Account Settings")).toBeInTheDocument();
  expect(screen.getByText(/demo@example.com/)).toBeInTheDocument();
});

test("logged-in user is sent away from the login page", async () => {
  renderAt("/login", loggedInUser);
  expect(await screen.findByText("Image Analysis")).toBeInTheDocument();
  expect(window.location.pathname).toBe("/");
});

test("old saved sessions without a token are ignored", async () => {
  renderAt("/profile", { id: 1, username: "old", email: "old@example.com" });
  expect(await screen.findByText("Welcome Back")).toBeInTheDocument();
});

test("unknown URL shows the 404 page", async () => {
  renderAt("/this-page-does-not-exist");
  expect(await screen.findByText("404")).toBeInTheDocument();
});
