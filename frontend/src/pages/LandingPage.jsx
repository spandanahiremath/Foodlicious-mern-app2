import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const foods = [
    { icon: "🍛", name: "Dal Makhani", cal: "320 kcal" },
    { icon: "🥗", name: "Buddha Bowl", cal: "280 kcal" },
    { icon: "🍳", name: "Egg Masala", cal: "210 kcal" },
    { icon: "🥣", name: "Oat Bowl", cal: "180 kcal" },
  ];

  return (
    <div>
      {/* NAV */}
      <nav style={styles.nav}>
        <div style={styles.navLogo} onClick={() => navigate("/")}>🍽️ Foodlicious</div>
        <div style={styles.navLinks}>
          <button style={styles.navLink} onClick={() => navigate("/home")}>Explore</button>
          <button style={styles.navLink} onClick={() => navigate("/search")}>Recipes</button>
          {user
            ? <button style={styles.navCta} onClick={() => navigate("/home")}>Go to App →</button>
            : <button style={styles.navCta} onClick={() => navigate("/login")}>Get Started →</button>
          }
        </div>
      </nav>

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.heroText}>
          <div style={styles.eyebrow}>🌿 India's #1 Fresh Food Platform</div>
          <h1 style={styles.h1}>
            Eat <em style={{ fontStyle: "italic", color: "#b8f0c8" }}>Fresh,</em><br />
            Live Better,<br />Every Day
          </h1>
          <p style={styles.heroSub}>
            Homemade nutrition, tracked to your goals. Personalised meal plans,
            calorie tracking, and fresh food — all in one place.
          </p>
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <button style={styles.btnWhiteLg} onClick={() => navigate("/login")}>Start for Free →</button>
            <button style={styles.btnGhostLg} onClick={() => navigate("/home")}>Browse Meals</button>
          </div>
        </div>
        <div style={styles.heroRight}>
          <div style={styles.foodGrid}>
            {foods.map((f, i) => (
              <div key={f.name} style={{ ...styles.foodCard, marginTop: i % 2 === 1 ? "24px" : "0" }}>
                <div style={{ fontSize: "48px", marginBottom: "8px" }}>{f.icon}</div>
                <div style={{ fontWeight: "700", fontSize: "14px", marginBottom: "4px" }}>{f.name}</div>
                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{f.cal}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* STATS */}
      <div style={styles.statsStrip}>
        {[{ n: "50K+", l: "Active Users" }, { n: "1,200+", l: "Recipes" }, { n: "7-day", l: "Free Trial" }, { n: "₹909", l: "3-month Plan" }].map(s => (
          <div key={s.l} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "Georgia, serif", fontSize: "36px", fontWeight: "900", color: "#7bbf8c" }}>{s.n}</div>
            <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginTop: "4px" }}>{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const G = { green: "#3a6b47", greenMid: "#4e8a5f", greenPale: "#e8f5ec", cream: "#faf8f3", dark: "#1c2b20", gray: "#6b7a6f", grayLight: "#dde8e0" };

const styles = {
  nav: { position: "sticky", top: 0, zIndex: 100, background: "rgba(250,248,243,0.94)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${G.grayLight}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 64px", height: "68px" },
  navLogo: { fontFamily: "Georgia, serif", fontSize: "22px", fontWeight: "700", color: G.green, cursor: "pointer", display: "flex", alignItems: "center", gap: "10px" },
  navLinks: { display: "flex", gap: "32px", alignItems: "center" },
  navLink: { fontSize: "14px", fontWeight: "600", color: G.gray, background: "none", border: "none", cursor: "pointer" },
  navCta: { background: G.green, color: "white", padding: "10px 24px", borderRadius: "100px", fontSize: "14px", fontWeight: "700", border: "none", cursor: "pointer" },
  hero: { background: `linear-gradient(135deg, ${G.green} 0%, ${G.greenMid} 60%, #5fa870 100%)`, minHeight: "90vh", display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", gap: "64px", padding: "80px", position: "relative", overflow: "hidden" },
  heroText: { position: "relative", zIndex: 1 },
  eyebrow: { display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)", padding: "8px 18px", borderRadius: "100px", fontSize: "13px", fontWeight: "600", marginBottom: "28px", border: "1px solid rgba(255,255,255,0.2)" },
  h1: { fontFamily: "Georgia, serif", fontSize: "clamp(48px, 5vw, 72px)", color: "white", lineHeight: 1.05, fontWeight: "900", marginBottom: "20px" },
  heroSub: { fontSize: "17px", color: "rgba(255,255,255,0.8)", lineHeight: 1.6, maxWidth: "440px", marginBottom: "40px" },
  btnWhiteLg: { padding: "18px 48px", borderRadius: "100px", fontSize: "17px", fontWeight: "700", background: "white", color: G.green, border: "none", cursor: "pointer" },
  btnGhostLg: { padding: "18px 48px", borderRadius: "100px", fontSize: "17px", fontWeight: "700", background: "rgba(255,255,255,0.15)", color: "white", border: "2px solid rgba(255,255,255,0.35)", cursor: "pointer" },
  heroRight: { position: "relative", zIndex: 1, display: "flex", justifyContent: "center" },
  foodGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", transform: "rotate(-2deg)" },
  foodCard: { background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "20px", padding: "24px 20px", textAlign: "center", color: "white" },
  statsStrip: { background: G.dark, padding: "32px 80px", display: "flex", justifyContent: "space-around" },
};
