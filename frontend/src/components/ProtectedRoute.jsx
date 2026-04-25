import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Prevent infinite loading screen
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f2faf4",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>
            🍽️
          </div>
          <p
            style={{
              color: "#4e8a5f",
              fontWeight: "700",
              fontSize: "16px",
            }}
          >
            Loading Foodlicious...
          </p>
        </div>
      </div>
    );
  }

  // Safe user check (prevents undefined crashes)
  const safeUser =
    user && typeof user === "object" ? user : null;

  // Not logged in → login
  if (!safeUser) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Safe onboarding check
  const onboardingComplete =
    safeUser?.onboardingComplete === true;

  const isOnOnboardingPage =
    location.pathname === "/onboarding";

  if (!onboardingComplete && !isOnOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}