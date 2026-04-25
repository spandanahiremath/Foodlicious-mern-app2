import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { mealAPI } from "../api";
import { useToast } from "../hooks/useToast";

const G = {
  green: "#3a6b47",
  greenMid: "#4e8a5f",
  greenPale: "#e8f5ec",
  greenXpale: "#f2faf4",
  cream: "#faf8f3",
  dark: "#1c2b20",
  gray: "#6b7a6f",
  grayLight: "#dde8e0",
  white: "#ffffff",
};

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { show, ToastContainer } = useToast();

  const [meals, setMeals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = [
    "All",
    "Breakfast",
    "Lunch",
    "Dinner",
    "Vegan",
    "Quick",
  ];

  useEffect(() => {
    loadMeals();
  }, [activeCategory]);

  const loadMeals = async () => {
    try {
      setLoading(true);

      const params =
        activeCategory !== "All"
          ? { category: activeCategory }
          : {};

      const [mealsRes, featuredRes] =
        await Promise.all([
          mealAPI.getAll(params),
          mealAPI.getAll({ featured: "true" }),
        ]);

      const mealsData =
        mealsRes?.data?.meals || [];

      const featuredData =
        featuredRes?.data?.meals || [];

      setMeals(Array.isArray(mealsData) ? mealsData : []);
      setFeatured(
        Array.isArray(featuredData)
          ? featuredData.slice(0, 4)
          : []
      );
    } catch (err) {
      console.error(err);
      show(
        "Could not load meals. Is the backend running?",
        "error"
      );
      setMeals([]);
      setFeatured([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    try {
      await mealAPI.seed();
      show(
        "Database seeded with sample meals! ✅"
      );
      loadMeals();
    } catch {
      show(
        "Seed failed — is the backend running?",
        "error"
      );
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const navItems = [
    { icon: "🏠", label: "Home", path: "/home" },
    { icon: "🔍", label: "Search", path: "/search" },
    { icon: "📦", label: "My Orders", path: "/orders" },
    { icon: "👤", label: "Profile", path: "/profile" },
  ];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "🌅 Good morning";
    if (h < 17) return "☀️ Good afternoon";
    return "🌙 Good evening";
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "260px 1fr",
        minHeight: "100vh",
      }}
    >
      <ToastContainer />

      {/* SIDEBAR */}
      <div
        style={{
          background: G.white,
          borderRight: `1px solid ${G.grayLight}`,
          position: "sticky",
          top: 0,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "28px",
            borderBottom: `1px solid ${G.grayLight}`,
            fontFamily: "Georgia, serif",
            fontSize: "20px",
            fontWeight: "700",
            color: G.green,
            cursor: "pointer",
          }}
          onClick={() => navigate("/home")}
        >
          🍽️ Foodlicious
        </div>

        <nav style={{ padding: "20px 16px", flex: 1 }}>
          {navItems.map((n) => (
            <button
              key={n.label}
              onClick={() => navigate(n.path)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "13px 16px",
                borderRadius: "14px",
                fontSize: "14px",
                fontWeight: "600",
                color:
                  window.location.pathname === n.path
                    ? G.green
                    : G.gray,
                background:
                  window.location.pathname === n.path
                    ? G.greenPale
                    : "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                marginBottom: "4px",
              }}
            >
              <span style={{ fontSize: "20px" }}>
                {n.icon}
              </span>
              {n.label}
            </button>
          ))}

          <button
            onClick={handleSeed}
            style={{
              marginTop: "12px",
              padding: "13px 16px",
              borderRadius: "14px",
              fontSize: "13px",
              fontWeight: "600",
              color: G.gray,
              background: "none",
              border: `1px dashed ${G.grayLight}`,
              width: "100%",
              cursor: "pointer",
            }}
          >
            🌱 Seed DB (dev)
          </button>
        </nav>

        {/* USER */}
        <div
          style={{
            padding: "20px 24px",
            borderTop: `1px solid ${G.grayLight}`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                background: G.green,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "800",
              }}
            >
              {user?.name?.[0] || "U"}
            </div>

            <div>
              <div style={{ fontWeight: "700" }}>
                {user?.name || "User"}
              </div>
              <div style={{ fontSize: "12px", color: G.gray }}>
                {user?.subscription?.plan || "Free Plan"}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              background: "#fee2e2",
              color: "#dc2626",
              border: "none",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ overflowY: "auto" }}>
        {/* HEADER */}
        <div
          style={{
            background: G.green,
            padding: "40px 48px",
            color: "white",
          }}
        >
          <div style={{ fontSize: "14px", opacity: 0.8 }}>
            {greeting()}, {user?.name || "User"}!
          </div>

          <div
            style={{
              fontFamily: "Georgia",
              fontSize: "30px",
              fontWeight: "700",
            }}
          >
            Healthy Meal Plan
          </div>
        </div>

        {/* BODY */}
        <div style={{ padding: "40px 48px" }}>
          {/* CATEGORY */}
          <div style={{ display: "flex", gap: "10px" }}>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCategory(c)}
                style={{
                  padding: "8px 18px",
                  borderRadius: "100px",
                  border: "1px solid #ddd",
                  background:
                    activeCategory === c
                      ? G.greenPale
                      : "white",
                  cursor: "pointer",
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* LOADING */}
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              🍽️ Loading meals...
            </div>
          ) : meals.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px" }}>
              No meals found
            </div>
          ) : (
            <div style={{ marginTop: "20px" }}>
              {meals.map((m) => (
                <MealRow
                  key={m._id}
                  meal={m}
                  onClick={() =>
                    navigate(`/meals/${m._id}`)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* SAFE COMPONENTS */

function MealRow({ meal, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "16px",
        background: "#fff",
        marginBottom: "10px",
        borderRadius: "12px",
        cursor: "pointer",
      }}
    >
      <div>
        <div style={{ fontWeight: "700" }}>
          {meal?.name || "Meal"}
        </div>
        <div style={{ fontSize: "12px", color: "#666" }}>
          {meal?.category || "Food"}
        </div>
      </div>

      <div>
        {meal?.nutrition?.calories || 0} kcal
      </div>
    </div>
  );
}