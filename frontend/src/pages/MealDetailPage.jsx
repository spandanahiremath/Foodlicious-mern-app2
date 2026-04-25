import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { mealAPI, orderAPI } from "../api";
import { useToast } from "../hooks/useToast";

const G = { green: "#3a6b47", greenPale: "#e8f5ec", greenXpale: "#f2faf4", cream: "#faf8f3", dark: "#1c2b20", gray: "#6b7a6f", grayLight: "#dde8e0", white: "#ffffff" };

export default function MealDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { show, ToastContainer } = useToast();

  const [meal, setMeal] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    mealAPI.getById(id)
      .then(res => setMeal(res.data.meal))
      .catch(() => show("Meal not found.", "error"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleOrder = async () => {
    try {
      setOrdering(true);
      await orderAPI.create([{ mealId: meal._id, quantity: qty }]);
      show("Order placed successfully! 🎉");
      setTimeout(() => navigate("/orders"), 800);
    } catch (err) {
      show(err.response?.data?.message || "Could not place order. Try again.", "error");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px" }}>🍽️</div>;
  if (!meal) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: G.gray }}>Meal not found</div>;

  const macros = [
    { icon: "🔥", val: `${meal.nutrition.calories}`, unit: "kcal", label: "Calories" },
    { icon: "💪", val: `${meal.nutrition.protein}g`, label: "Protein" },
    { icon: "🌾", val: `${meal.nutrition.carbs}g`, label: "Carbs" },
    { icon: "🫙", val: `${meal.nutrition.fat}g`, label: "Total Fat" },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 480px" }}>
      <ToastContainer />

      {/* LEFT: visual */}
      <div style={{ background: `linear-gradient(160deg, ${G.greenXpale}, ${G.greenPale} 60%, #b8e6c0)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "160px", position: "sticky", top: 0, height: "100vh" }}>
        {meal.emoji}
      </div>

      {/* RIGHT: details */}
      <div style={{ background: G.white, padding: "48px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "28px" }}>
        <button onClick={() => navigate(-1)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: G.gray, fontSize: "14px", fontWeight: "600", background: "none", border: "none", cursor: "pointer", padding: 0 }}>← Back</button>

        <div>
          <div style={{ display: "inline-block", background: G.greenPale, color: G.green, fontSize: "12px", fontWeight: "700", padding: "6px 14px", borderRadius: "100px", marginBottom: "12px" }}>
            {meal.isVeg ? "🌿 Vegetarian" : "🍗 Non-Veg"} · {meal.category}
          </div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "28px", fontWeight: "700", lineHeight: 1.2, marginBottom: "6px" }}>{meal.name}</h1>
          <p style={{ color: G.gray, fontSize: "14px" }}>{meal.servingSize} · ⭐ {meal.rating} ({meal.reviewCount} reviews)</p>
        </div>

        {/* Macros */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {macros.map(m => (
            <div key={m.label} style={{ background: G.greenXpale, borderRadius: "16px", padding: "18px 20px" }}>
              <div style={{ fontSize: "22px", marginBottom: "6px" }}>{m.icon}</div>
              <div style={{ fontFamily: "Georgia, serif", fontSize: "22px", fontWeight: "700", color: G.green }}>{m.val}</div>
              <div style={{ fontSize: "12px", color: G.gray, marginTop: "2px" }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Ingredients */}
        {meal.ingredients?.length > 0 && (
          <div style={{ background: G.greenXpale, borderRadius: "16px", padding: "20px" }}>
            <div style={{ fontWeight: "700", fontSize: "14px", marginBottom: "8px" }}>Ingredients</div>
            <div style={{ color: G.gray, fontSize: "14px", lineHeight: "1.8" }}>
              {meal.ingredients.join(", ")}
            </div>
          </div>
        )}

        {/* Prep time */}
        <div style={{ display: "flex", gap: "16px" }}>
          <div style={{ flex: 1, background: G.greenXpale, borderRadius: "12px", padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: "20px" }}>⏱️</div>
            <div style={{ fontWeight: "700", fontSize: "16px", marginTop: "4px" }}>{meal.prepTimeMin} min</div>
            <div style={{ fontSize: "12px", color: G.gray }}>Prep time</div>
          </div>
          <div style={{ flex: 1, background: G.greenXpale, borderRadius: "12px", padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: "20px" }}>💰</div>
            <div style={{ fontWeight: "700", fontSize: "16px", marginTop: "4px" }}>₹{meal.price}</div>
            <div style={{ fontSize: "12px", color: G.gray }}>Per serving</div>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <div style={{ fontWeight: "700", fontSize: "15px", marginBottom: "12px" }}>Quantity</div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", background: G.greenXpale, borderRadius: "16px", padding: "16px 20px" }}>
            <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: "36px", height: "36px", borderRadius: "10px", background: G.white, border: "none", fontSize: "20px", fontWeight: "700", color: G.green, cursor: "pointer" }}>−</button>
            <span style={{ fontFamily: "Georgia, serif", fontSize: "22px", fontWeight: "700", flex: 1, textAlign: "center" }}>{qty}</span>
            <button onClick={() => setQty(q => q + 1)} style={{ width: "36px", height: "36px", borderRadius: "10px", background: G.white, border: "none", fontSize: "20px", fontWeight: "700", color: G.green, cursor: "pointer" }}>+</button>
            <span style={{ color: G.gray, fontSize: "14px", marginLeft: "8px" }}>serving each</span>
          </div>
        </div>

        <button onClick={handleOrder} disabled={ordering}
          style={{ padding: "18px 32px", borderRadius: "100px", fontSize: "16px", fontWeight: "700", background: G.green, color: G.white, border: "none", cursor: "pointer", opacity: ordering ? 0.7 : 1, transition: "all 0.2s" }}>
          {ordering ? "Placing order..." : `🛒 Order Now — ₹${meal.price * qty}`}
        </button>
      </div>
    </div>
  );
}
