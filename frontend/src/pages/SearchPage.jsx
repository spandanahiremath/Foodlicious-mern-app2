import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { mealAPI } from "../api";
import { useToast } from "../hooks/useToast";

const G = { green: "#3a6b47", greenPale: "#e8f5ec", greenXpale: "#f2faf4", cream: "#faf8f3", dark: "#1c2b20", gray: "#6b7a6f", grayLight: "#dde8e0", white: "#ffffff" };

export default function SearchPage() {
  const navigate = useNavigate();
  const { show, ToastContainer } = useToast();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [allMeals, setAllMeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  // Load all meals on mount for suggestions
  useEffect(() => {
    mealAPI.getAll().then(res => setAllMeals(res.data.meals)).catch(() => {});
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.trim().length < 2) { setResults([]); return; }

    debounceRef.current = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await mealAPI.search(q.trim());
        setResults(res.data.meals);
      } catch {
        show("Search failed. Is the backend running?", "error");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [q]);

  const displayed = q.trim().length >= 2 ? results : allMeals;

  return (
    <div style={{ minHeight: "100vh", background: G.cream }}>
      <ToastContainer />

      {/* Header */}
      <div style={{ background: G.green, padding: "48px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
          <button onClick={() => navigate("/home")} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "10px", padding: "8px 14px", color: "white", cursor: "pointer", fontSize: "16px" }}>←</button>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: "36px", color: "white", fontWeight: "700" }}>Find your perfect meal</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", background: G.white, borderRadius: "100px", padding: "16px 28px", maxWidth: "640px", marginTop: "20px", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
          <span style={{ fontSize: "20px" }}>🔍</span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search recipes, ingredients, cuisine..."
            autoFocus style={{ flex: 1, border: "none", fontSize: "16px", color: G.dark, background: "transparent", outline: "none", fontFamily: "inherit" }} />
          {q && <button onClick={() => setQ("")} style={{ background: G.greenPale, border: "none", borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer", fontSize: "14px", color: G.green }}>×</button>}
        </div>
        {q.trim().length >= 2 && (
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", marginTop: "12px", marginLeft: "4px" }}>
            {loading ? "Searching..." : `${results.length} results for "${q}"`}
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{ padding: "48px 80px" }}>
        {!q && <h2 style={{ fontFamily: "Georgia, serif", fontSize: "20px", fontWeight: "700", marginBottom: "24px", color: G.gray }}>All meals</h2>}

        {displayed.length === 0 && !loading && q.trim().length >= 2 ? (
          <div style={{ textAlign: "center", padding: "80px", color: G.gray }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>🔍</div>
            <div style={{ fontWeight: "700", fontSize: "18px", marginBottom: "8px" }}>No results for "{q}"</div>
            <div style={{ fontSize: "14px" }}>Try different keywords or check the spelling.</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
            {displayed.map(m => (
              <div key={m._id} onClick={() => navigate(`/meals/${m._id}`)}
                style={{ background: G.white, borderRadius: "20px", padding: "28px", cursor: "pointer", border: "2px solid transparent", boxShadow: "0 2px 12px rgba(28,43,32,0.06)", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = G.green; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}>
                <div style={{ fontSize: "48px", marginBottom: "12px" }}>{m.emoji}</div>
                <div style={{ display: "inline-block", background: G.greenPale, color: G.green, fontSize: "11px", fontWeight: "700", padding: "4px 12px", borderRadius: "100px", marginBottom: "10px" }}>{m.category}</div>
                <div style={{ fontWeight: "700", fontSize: "17px", marginBottom: "6px" }}>{m.name}</div>
                <div style={{ color: G.gray, fontSize: "14px", marginBottom: "16px" }}>{m.nutrition.calories} kcal · {m.prepTimeMin} min · ₹{m.price}</div>
                <button style={{ width: "100%", padding: "10px 20px", borderRadius: "100px", background: G.greenPale, color: G.green, border: "none", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>
                  View Recipe →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
