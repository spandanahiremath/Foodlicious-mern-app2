import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { userAPI } from "../api";
import { useToast } from "../hooks/useToast";

const STEPS = ["Your Name", "Language", "Biological Sex", "Activity Level", "Body Metrics", "Health Conditions"];
const G = { green: "#3a6b47", greenPale: "#e8f5ec", greenXpale: "#f2faf4", cream: "#faf8f3", dark: "#1c2b20", gray: "#6b7a6f", grayLight: "#dde8e0" };

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const { show, ToastContainer } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || "",
    language: "English",
    biologicalSex: "Female",
    activityLevel: "Moderately Active",
    age: "",
    heightCm: "",
    weightKg: "",
    medicalConditions: [],
  });

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const toggleCondition = (c) => {
    if (c === "None") { update("medicalConditions", ["None"]); return; }
    setForm(p => ({
      ...p,
      medicalConditions: p.medicalConditions.includes(c)
        ? p.medicalConditions.filter(x => x !== c)
        : [...p.medicalConditions.filter(x => x !== "None"), c],
    }));
  };

  const handleFinish = async () => {
    try {
      setSaving(true);
      const { data } = await userAPI.saveOnboarding({
        language: form.language,
        biologicalSex: form.biologicalSex,
        activityLevel: form.activityLevel,
        age: Number(form.age) || null,
        heightCm: Number(form.heightCm) || null,
        weightKg: Number(form.weightKg) || null,
        medicalConditions: form.medicalConditions,
      });
      updateUser(data.user);
      show(`Your daily calorie goal: ${data.dailyCalorieGoal} kcal 🔥`);
      setTimeout(() => navigate("/home", { replace: true }), 1200);
    } catch (err) {
      show(err.response?.data?.message || "Could not save profile. Try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "340px 1fr" }}>
      <ToastContainer />

      {/* SIDEBAR */}
      <div style={{ background: G.green, padding: "56px 40px", display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: "20px", color: "white", cursor: "pointer", marginBottom: "48px" }} onClick={() => navigate("/")}>🍽️ Foodlicious</div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          {STEPS.map((s, i) => {
            const state = i < step - 1 ? "done" : i === step - 1 ? "active" : "upcoming";
            return (
              <div key={s} style={{ display: "flex", alignItems: "flex-start", gap: "16px", padding: "14px 0", position: "relative" }}>
                {i < STEPS.length - 1 && <div style={{ position: "absolute", left: "15px", top: "48px", width: "2px", height: "calc(100% - 14px)", background: "rgba(255,255,255,0.2)" }} />}
                <div style={{ width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "800", background: state === "done" ? "white" : state === "active" ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)", color: state === "done" ? G.green : state === "active" ? "white" : "rgba(255,255,255,0.4)", border: state === "active" ? "2px solid white" : "none" }}>
                  {state === "done" ? "✓" : i + 1}
                </div>
                <div style={{ fontSize: "14px", fontWeight: "600", paddingTop: "6px", color: state === "upcoming" ? "rgba(255,255,255,0.3)" : state === "done" ? "rgba(255,255,255,0.75)" : "white" }}>{s}</div>
              </div>
            );
          })}
        </div>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>Step {step} of {STEPS.length}</div>
      </div>

      {/* CONTENT */}
      <div style={{ background: G.cream, padding: "64px 80px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {/* Progress bar */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "40px" }}>
          {STEPS.map((_, i) => <div key={i} style={{ flex: 1, height: "5px", borderRadius: "3px", background: i < step ? G.green : G.grayLight, transition: "background 0.4s" }} />)}
        </div>

        {/* Step content */}
        {step === 1 && <StepName form={form} update={update} />}
        {step === 2 && <StepLang form={form} update={update} />}
        {step === 3 && <StepSex form={form} update={update} />}
        {step === 4 && <StepActivity form={form} update={update} />}
        {step === 5 && <StepMetrics form={form} update={update} />}
        {step === 6 && <StepConditions form={form} toggleCondition={toggleCondition} />}

        {/* Footer buttons */}
        <div style={{ display: "flex", gap: "16px", marginTop: "48px", paddingTop: "32px", borderTop: `1px solid ${G.grayLight}` }}>
          {step > 1 && <button style={styles.btnGhost} onClick={() => setStep(s => s - 1)}>← Back</button>}
          <button style={{ ...styles.btnPrimary, marginLeft: "auto", opacity: saving ? 0.7 : 1 }}
            onClick={step < STEPS.length ? () => setStep(s => s + 1) : handleFinish}
            disabled={saving}>
            {saving ? "Saving..." : step < STEPS.length ? "Continue →" : "Finish Setup 🎉"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Step sub-components ───────────────────────────────────

function StepName({ form, update }) {
  return (
    <>
      <div style={{ fontSize: "56px", marginBottom: "16px" }}>👋</div>
      <h2 style={styles.title}>Hey there!</h2>
      <p style={styles.sub}>We're happy you've taken the first step! Let us take a few details to kickstart your journey.</p>
      <div style={{ maxWidth: "440px" }}>
        <label style={styles.label}>What is your name?</label>
        <input style={styles.input} placeholder="Enter your full name" value={form.name} onChange={e => update("name", e.target.value)} />
      </div>
    </>
  );
}

function StepLang({ form, update }) {
  const langs = ["Hindi", "English", "Tamil", "Telugu", "Kannada", "Malayalam", "Gujarati", "Bengali", "Marathi", "Other"];
  return (
    <>
      <h2 style={styles.title}>Which language do you prefer?</h2>
      <p style={styles.sub}>This does not affect your app language — it helps us personalise content for you.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        {langs.map(l => <Chip key={l} label={l} active={form.language === l} onClick={() => update("language", l)} />)}
      </div>
    </>
  );
}

function StepSex({ form, update }) {
  const opts = [
    { l: "Female", icon: "♀️", desc: "Affects caloric and hormonal recommendations" },
    { l: "Male", icon: "♂️", desc: "Affects caloric and muscle-building recommendations" },
    { l: "Other", icon: "⚧", desc: "We'll use general recommendations" },
  ];
  return (
    <>
      <h2 style={styles.title}>What's your biological sex?</h2>
      <p style={styles.sub}>We support all gender expressions. We need this only to calculate accurate body metrics.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "520px" }}>
        {opts.map(o => (
          <OptionCard key={o.l} icon={o.icon} label={o.l} desc={o.desc} active={form.biologicalSex === o.l} onClick={() => update("biologicalSex", o.l)} />
        ))}
      </div>
    </>
  );
}

function StepActivity({ form, update }) {
  const opts = [
    { l: "Little or No Activity", icon: "🛌", desc: "Mostly resting, very little movement through the day" },
    { l: "Lightly Active", icon: "🚶", desc: "Light walking, below 6,000 steps per day" },
    { l: "Moderately Active", icon: "🏃", desc: "Regular walks, staying active — like an active parent!" },
    { l: "Very Active", icon: "💪", desc: "Intense daily exercise — gym, construction, marathons" },
  ];
  return (
    <>
      <h2 style={styles.title}>How active are you?</h2>
      <p style={styles.sub}>Based on your lifestyle, we'll calculate your daily caloric requirements accurately.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "560px" }}>
        {opts.map(o => (
          <OptionCard key={o.l} icon={o.icon} label={o.l} desc={o.desc} active={form.activityLevel === o.l} onClick={() => update("activityLevel", o.l)} />
        ))}
      </div>
    </>
  );
}

function StepMetrics({ form, update }) {
  const fields = [
    { key: "age", label: "Age", icon: "🎂", ph: "e.g. 26", unit: "years" },
    { key: "heightCm", label: "Height", icon: "📏", ph: "e.g. 165", unit: "cm" },
    { key: "weightKg", label: "Weight", icon: "⚖️", ph: "e.g. 62", unit: "kg" },
  ];
  return (
    <>
      <div style={{ fontSize: "48px", marginBottom: "12px" }}>👤</div>
      <h2 style={styles.title}>About you</h2>
      <p style={styles.sub}>Personal health profile · Dietary preferences · Body Metrics</p>
      <div style={{ maxWidth: "480px" }}>
        {fields.map(f => (
          <div key={f.key} style={styles.metricRow}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span style={{ fontSize: "24px" }}>{f.icon}</span>
              <span style={{ fontWeight: "700", fontSize: "16px" }}>{f.label}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input value={form[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.ph}
                style={{ border: "none", background: "transparent", textAlign: "right", fontSize: "16px", fontWeight: "700", color: G.green, width: "100px", outline: "none" }} />
              <span style={{ color: G.gray, fontSize: "14px" }}>{f.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function StepConditions({ form, toggleCondition }) {
  const conditions = ["None", "Diabetes", "Pre-Diabetes", "Cholesterol", "Hypertension", "PCOS", "Thyroid", "Physical Injury", "Excessive Stress / Anxiety", "Sleep Issues", "Depression", "Anger Issues", "Loneliness", "Relationship Stress"];
  return (
    <>
      <h2 style={styles.title}>Any medical conditions we should know?</h2>
      <p style={styles.sub}>This helps us guide your nutrition safely and precisely. Select all that apply.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        {conditions.map(c => <Chip key={c} label={c} active={form.medicalConditions.includes(c)} onClick={() => toggleCondition(c)} />)}
      </div>
    </>
  );
}

// ── Reusable mini components ──────────────────────────────

function Chip({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ padding: "8px 18px", borderRadius: "100px", border: `2px solid ${active ? G.green : G.grayLight}`, background: active ? G.greenPale : "white", color: active ? G.green : G.dark, fontWeight: "700", fontSize: "14px", cursor: "pointer", transition: "all 0.2s" }}>
      {label}
    </button>
  );
}

function OptionCard({ icon, label, desc, active, onClick }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "18px 24px", borderRadius: "16px", border: `2px solid ${active ? G.green : G.grayLight}`, background: active ? G.greenPale : "white", cursor: "pointer", transition: "all 0.2s" }}>
      <span style={{ fontSize: "28px", flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontWeight: "700", fontSize: "15px", color: G.dark }}>{label}</div>
        <div style={{ fontSize: "13px", color: G.gray, marginTop: "2px" }}>{desc}</div>
      </div>
    </div>
  );
}


const styles = {
  title: { fontFamily: "Georgia, serif", fontSize: "34px", fontWeight: "700", lineHeight: 1.2, marginBottom: "10px", color: G.dark },
  sub: { color: G.gray, fontSize: "15px", lineHeight: 1.6, marginBottom: "32px", maxWidth: "480px" },
  label: { fontSize: "12px", fontWeight: "700", color: G.gray, letterSpacing: "0.8px", textTransform: "uppercase", display: "block", marginBottom: "8px" },
  input: { width: "100%", padding: "14px 18px", border: `2px solid ${G.grayLight}`, borderRadius: "14px", fontSize: "16px", background: "white", outline: "none", fontFamily: "inherit" },
  metricRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", border: `2px solid ${G.grayLight}`, borderRadius: "16px", background: "white", marginBottom: "12px" },
  btnPrimary: { padding: "14px 32px", borderRadius: "100px", fontSize: "15px", fontWeight: "700", background: G.green, color: "white", border: "none", cursor: "pointer" },
  btnGhost: { padding: "14px 32px", borderRadius: "100px", fontSize: "15px", fontWeight: "700", background: G.greenPale, color: G.green, border: "none", cursor: "pointer" },
};
