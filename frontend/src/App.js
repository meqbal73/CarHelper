import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import { ProtectedRoute, GuestRoute } from "./components/ProtectedRoute";
import Home from "./pages/Home";
import "./style.css";

// Performance: every page except Home is code-split with React.lazy, so the
// browser only downloads a page's JavaScript the first time it is opened.
const Login = lazy(() => import("./pages/Login"));
const SignUp = lazy(() => import("./pages/SignUp"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const Profile = lazy(() => import("./pages/Profile"));
const ImageDiagnosis = lazy(() => import("./pages/ImageDiagnosis"));
const SymptomDescription = lazy(() => import("./pages/SymptomDescription"));
const RepairCostEstimator = lazy(() => import("./pages/RepairCostEstimator"));
const ResaleValueCalculator = lazy(() => import("./pages/ResaleValueCalculator"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** Shown while a lazily loaded page is being downloaded. */
function PageLoader() {
  return <div className="spinner page-loader" role="status" aria-label="Loading page" />;
}

/**
 * Route map of the app.
 *  - Public:    home and the 404 page
 *  - Guest-only: login, signup, forgot password (logged-in users are sent home)
 *  - Protected: profile and all AI tools (guests are sent to /login)
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Navbar />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route element={<GuestRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/image" element={<ImageDiagnosis />} />
              <Route path="/symptoms" element={<SymptomDescription />} />
              <Route path="/repair" element={<RepairCostEstimator />} />
              <Route path="/resale" element={<ResaleValueCalculator />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AppProvider>
    </BrowserRouter>
  );
}
