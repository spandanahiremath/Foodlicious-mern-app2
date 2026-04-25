import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../api";
import { useToast } from "../hooks/useToast";

// ─── OTP Step enum ────────────────────────────────────────
const OTP_STEP = { IDLE: "idle", SENT: "sent", VERIFYING: "verifying" };

export default function LoginPage() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { loginWithGoogle, user, loading, updateUser } = useAuth();
  const { show, ToastContainer } = useToast();

  const [phone, setPhone]       = useState("");
  const [otp, setOtp]           = useState("");
  const [otpStep, setOtpStep]   = useState(OTP_STEP.IDLE);
  const [otpLoading, setOtpLoading] = useState(false);
  const [devOtp, setDevOtp]     = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [debugInfo, setDebugInfo] = useState(null);
  const [showDebug, setShowDebug] = useState(false);

  const currentPort = window.location.port;
  const hasClientId = !!(
    import.meta.env.VITE_GOOGLE_CLIENT_ID &&
    import.meta.env.VITE_GOOGLE_CLIENT_ID !== "your_google_client_id.apps.googleusercontent.com"
  );

  // If already logged in, redirect
  useEffect(() => {
    if (!loading && user) {
      const dest = user.onboardingComplete
        ? location.state?.from?.pathname || "/home"
        : "/onboarding";
      navigate(dest, { replace: true });
    }
  }, [user, loading, navigate, location]);

  // Resend countdown timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  // Load debug info
  const loadDebug = async () => {
    try {
      const { data } = await authAPI.debug();
      setDebugInfo(data);
    } catch (e) {
      setDebugInfo({ error: "Backend not reachable — is it running on port 5000?" });
    }
    setShowDebug(true);
  };

  // ── Google login ─────────────────────────────────────────
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const loggedInUser = await loginWithGoogle(credentialResponse.credential);
      show(`Welcome, ${loggedInUser.name.split(" ")[0]}! 🎉`);
      setTimeout(() => navigate(loggedInUser.onboardingComplete ? "/home" : "/onboarding", { replace: true }), 600);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.hint || "Google login failed";
      const hint = err.response?.data?.hint;
      show(msg, "error");
      if (hint) show(`💡 Hint: ${hint}`, "warning");
      console.error("Google login error:", err.response?.data);
    }
  };

  const handleGoogleError = () => {
    show("Google popup was blocked or closed. Try again.", "error");
  };

  // ── Send OTP ─────────────────────────────────────────────
  const handleSendOtp = async () => {
    const clean = phone.replace(/\D/g, "");
    if (clean.length !== 10) {
      show("Enter a valid 10-digit mobile number", "error");
      return;
    }
    try {
      setOtpLoading(true);
      const { data } = await authAPI.sendOTP(clean);
      setOtpStep(OTP_STEP.SENT);
      setResendTimer(60);
      if (data.devOtp) {
        setDevOtp(data.devOtp);
        show(`Dev mode: OTP is ${data.devOtp}`, "warning");
      } else {
        show(`OTP sent to +91${clean} ✓`);
      }
    } catch (err) {
      show(err.response?.data?.message || "Could not send OTP. Is the backend running?", "error");
    } finally {
      setOtpLoading(false);
    }
  };

  // ── Verify OTP & login ────────────────────────────────────
  const handleVerifyOtp = async () => {
    if (otp.trim().length !== 6) {
      show("Enter the 6-digit OTP", "error");
      return;
    }
    try {
      setOtpLoading(true);
      const { data } = await authAPI.verifyOTP(phone.replace(/\D/g, ""), otp.trim());
      localStorage.setItem("fl_token", data.token);
      localStorage.setItem("fl_user", JSON.stringify(data.user));
      updateUser(data.user);
      show(`Welcome! 🎉`);
      setTimeout(() => navigate(data.user.onboardingComplete ? "/home" : "/onboarding", { replace: true }), 600);
    } catch (err) {
      show(err.response?.data?.message || "OTP verification failed", "error");
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div style={S.layout}>
      <ToastContainer />

      {/* ── LEFT PANEL ─────────────────────────────────── */}
      <div style={S.left}>
        <div style={S.brand} onClick={() => navigate("/")}>🍽️ Foodlicious</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h2 style={S.leftH}>Your healthy journey starts here.</h2>
          <p style={S.leftP}>Personalised meal plans, calorie tracking, and homemade food — all in one place.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "40px" }}>
            {["✓ 7-day free trial", "✓ Personalised meal plans", "✓ 1,200+ healthy recipes", "✓ Cancel anytime"].map(f => (
              <div key={f} style={{ color: "rgba(255,255,255,0.85)", fontSize: "15px", fontWeight: "600" }}>{f}</div>
            ))}
          </div>
          <div style={S.testimonial}>
            <div style={{ color: "rgba(255,255,255,0.9)", fontSize: "14px", fontStyle: "italic", lineHeight: 1.6, marginBottom: "8px" }}>
              "Lost 8kg in 3 months — the meal plans are incredible!"
            </div>
            <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", fontWeight: "600" }}>— Priya S., Mumbai</div>
          </div>
        </div>
        <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "12px" }}>© 2025 Foodlicious. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────── */}
      <div style={S.right}>
        <div style={S.form}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>🍽️</div>
          <h3 style={S.formTitle}>Welcome to Foodlicious</h3>
          <p style={S.formSub}>Sign in to access your personalised meal plans and calorie tracker.</p>

          {/* ── GOOGLE BUTTON ─────────────────────────── */}
          {hasClientId ? (
            <div style={{ marginBottom: "20px" }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                useOneTap={false}
                shape="rectangular"
                size="large"
                width="368"
                text="signin_with"
                logo_alignment="left"
              />
            </div>
          ) : (
            <div style={S.missingId}>
              ⚠ <strong>VITE_GOOGLE_CLIENT_ID</strong> not set in <code>frontend/.env</code>.
              <br />Restart Vite after adding it.
            </div>
          )}

          {/* PORT WARNING */}
          {currentPort !== "5173" && hasClientId && (
            <div style={S.portWarn}>
              ⚠ You're on port <strong>{currentPort}</strong>. Make sure{" "}
              <code>http://localhost:{currentPort}</code> is in Google Console → Authorized JS origins.
            </div>
          )}

          <div style={S.divider}>
            <div style={S.divLine} /><span style={S.divText}>or continue with phone</span><div style={S.divLine} />
          </div>

          {/* ── OTP FLOW ──────────────────────────────── */}
          {otpStep === OTP_STEP.IDLE ? (
            /* Step 1: Phone number entry */
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={S.phoneRow}>
                <span style={S.phonePrefix}>+91</span>
                <input
                  style={S.phoneInput}
                  type="tel" maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={e => e.key === "Enter" && handleSendOtp()}
                />
              </div>
              {phone.length > 0 && phone.length < 10 && (
                <p style={{ color: "#dc2626", fontSize: "12px" }}>Enter a valid 10-digit number</p>
              )}
              <button
                style={{ ...S.btnPrimary, opacity: phone.length === 10 && !otpLoading ? 1 : 0.5 }}
                disabled={phone.length !== 10 || otpLoading}
                onClick={handleSendOtp}
              >
                {otpLoading ? "Sending..." : "Send OTP →"}
              </button>
            </div>
          ) : (
            /* Step 2: OTP entry */
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {/* Show which phone */}
              <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", background: G.greenPale, borderRadius: "12px" }}>
                <span style={{ fontSize: "20px" }}>📱</span>
                <div>
                  <div style={{ fontWeight: "700", fontSize: "14px" }}>+91 {phone}</div>
                  <button onClick={() => { setOtpStep(OTP_STEP.IDLE); setOtp(""); setDevOtp(""); }}
                    style={{ background: "none", border: "none", color: G.green, fontSize: "12px", cursor: "pointer", padding: 0, fontWeight: "600" }}>
                    ← Change number
                  </button>
                </div>
              </div>

              {/* Dev OTP display */}
              {devOtp && (
                <div style={{ background: "#fef9c3", border: "1px solid #fbbf24", borderRadius: "12px", padding: "12px 16px", fontSize: "14px", color: "#78350f" }}>
                  🛠 <strong>Dev mode OTP:</strong>{" "}
                  <code style={{ fontSize: "20px", fontWeight: "900", letterSpacing: "4px", color: G.green }}>{devOtp}</code>
                  <div style={{ fontSize: "12px", marginTop: "4px", color: "#92400e" }}>
                    In production this is sent via SMS — integrate Twilio/MSG91 in <code>otpController.js</code>
                  </div>
                </div>
              )}

              {/* OTP input boxes */}
              <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    maxLength={1}
                    type="tel"
                    value={otp[i] || ""}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, "");
                      const next = otp.split("");
                      next[i] = val;
                      setOtp(next.join(""));
                      if (val && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
                    }}
                    onKeyDown={e => {
                      if (e.key === "Backspace" && !otp[i] && i > 0) {
                        document.getElementById(`otp-${i - 1}`)?.focus();
                      }
                    }}
                    style={{
                      width: "48px", height: "56px", textAlign: "center",
                      fontSize: "22px", fontWeight: "800",
                      border: `2px solid ${otp[i] ? G.green : G.grayLight}`,
                      borderRadius: "12px", color: G.green,
                      background: otp[i] ? G.greenPale : "white",
                      outline: "none", transition: "all 0.2s",
                    }}
                  />
                ))}
              </div>

              <button
                style={{ ...S.btnPrimary, opacity: otp.length === 6 && !otpLoading ? 1 : 0.5 }}
                disabled={otp.length !== 6 || otpLoading}
                onClick={handleVerifyOtp}
              >
                {otpLoading ? "Verifying..." : "Verify & Continue →"}
              </button>

              {/* Resend */}
              <div style={{ textAlign: "center", fontSize: "13px", color: G.gray }}>
                Didn't receive it?{" "}
                {resendTimer > 0 ? (
                  <span>Resend in <strong>{resendTimer}s</strong></span>
                ) : (
                  <span style={{ color: G.green, fontWeight: "700", cursor: "pointer" }} onClick={() => { setOtp(""); setDevOtp(""); handleSendOtp(); }}>
                    Resend OTP
                  </span>
                )}
              </div>
            </div>
          )}

          <p style={{ textAlign: "center", color: G.gray, fontSize: "12px", lineHeight: 1.6, margin: "20px 0 16px" }}>
            By continuing, you agree to our{" "}
            <span style={{ color: G.green, fontWeight: "700", cursor: "pointer" }}>Terms of Service</span> and{" "}
            <span style={{ color: G.green, fontWeight: "700", cursor: "pointer" }}>Privacy Policy</span>.
          </p>

          {/* ── BACK TO HOME ──────────────────────────── */}
          <p style={{ textAlign: "center", fontSize: "14px" }}>
            <span style={{ cursor: "pointer", color: G.green, fontWeight: "700" }} onClick={() => navigate("/")}>← Back to home</span>
          </p>

          {/* ── CONTINUE WITHOUT LOGIN ────────────────── */}
<p style={{ textAlign: "center", marginTop: "12px" }}>
  <span
    onClick={() => navigate("/home")}
    style={{
      cursor: "pointer",
      color: "#2563eb",
      fontWeight: "600",
      fontSize: "14px",
      textDecoration: "underline",
      textUnderlineOffset: "3px",
    }}
  >
    Continue without login →
  </span>
</p>
        </div>

        {/* ── DEBUG PANEL ───────────────────────────────── */}
        <div style={S.devBox}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>🛠 Dev Setup</strong>
            <button onClick={loadDebug} style={{ background: G.green, color: "white", border: "none", borderRadius: "8px", padding: "4px 10px", fontSize: "11px", cursor: "pointer", fontWeight: "700" }}>
              Check Backend
            </button>
          </div>

          {showDebug && debugInfo && (
            <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
              {debugInfo.error ? (
                <div style={{ color: "#dc2626", fontWeight: "700" }}>❌ {debugInfo.error}</div>
              ) : (
                <>
                  <StatusRow ok={debugInfo.mongoConnected} label="MongoDB connected" />
                  <StatusRow ok={debugInfo.googleClientIdSet} label="GOOGLE_CLIENT_ID set in backend .env" />
                  <StatusRow ok={debugInfo.jwtSecretSet} label="JWT_SECRET set" />
                  <StatusRow ok={currentPort === "5173" || true} label={`Port ${currentPort} (add to Google Console)`} />
                  {debugInfo.googleClientIdPrefix && (
                    <div style={{ fontSize: "11px", color: "#6b7280" }}>Client ID: {debugInfo.googleClientIdPrefix}</div>
                  )}
                </>
              )}
            </div>
          )}

          {!showDebug && (
            <ul style={{ marginTop: "8px", paddingLeft: "16px", lineHeight: "1.9", fontSize: "12px" }}>
              <li>Backend running on <code>localhost:5000</code>?</li>
              <li><code>GOOGLE_CLIENT_ID</code> set in <code>backend/.env</code>?</li>
              <li><code>VITE_GOOGLE_CLIENT_ID</code> set in <code>frontend/.env</code>?</li>
              <li><code>localhost:{currentPort}</code> added to Google Console?</li>
              <li>Restarted Vite after editing .env?</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusRow({ ok, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
      <span style={{ color: ok ? "#16a34a" : "#dc2626", fontWeight: "700" }}>{ok ? "✓" : "✗"}</span>
      <span style={{ color: ok ? "#166534" : "#991b1b" }}>{label}</span>
    </div>
  );
}

const G = { green: "#3a6b47", greenPale: "#e8f5ec", cream: "#faf8f3", dark: "#1c2b20", gray: "#6b7a6f", grayLight: "#dde8e0" };

const S = {
  layout: { minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr" },
  left: { background: "linear-gradient(160deg, #3a6b47 0%, #2d5236 100%)", display: "flex", flexDirection: "column", padding: "64px 56px" },
  brand: { fontFamily: "Georgia,serif", fontSize: "22px", color: "white", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px" },
  leftH: { fontFamily: "Georgia,serif", fontSize: "42px", color: "white", fontWeight: "900", lineHeight: 1.15, marginBottom: "20px" },
  leftP: { color: "rgba(255,255,255,0.75)", fontSize: "16px", lineHeight: 1.7, maxWidth: "360px", marginBottom: "32px" },
  testimonial: { background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "16px", padding: "20px 24px" },
  right: { background: G.cream, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 64px", gap: "20px" },
  form: { width: "100%", maxWidth: "420px" },
  formTitle: { fontFamily: "Georgia,serif", fontSize: "30px", fontWeight: "700", color: G.dark, marginBottom: "8px" },
  formSub: { color: G.gray, fontSize: "15px", lineHeight: 1.6, marginBottom: "24px" },
  missingId: { background: "#fef3c7", border: "1px solid #fbbf24", borderRadius: "12px", padding: "14px 16px", fontSize: "13px", color: "#78350f", marginBottom: "20px", lineHeight: 1.6 },
  portWarn: { background: "#fff7ed", border: "1px solid #fb923c", borderRadius: "12px", padding: "12px 16px", fontSize: "12px", color: "#7c2d12", marginBottom: "16px" },
  divider: { display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" },
  divLine: { flex: 1, height: "1px", background: G.grayLight },
  divText: { color: G.gray, fontSize: "13px", whiteSpace: "nowrap" },
  phoneRow: { display: "flex", border: `2px solid ${G.grayLight}`, borderRadius: "14px", overflow: "hidden", background: "white" },
  phonePrefix: { padding: "14px 18px", background: G.greenPale, color: G.green, fontWeight: "700", fontSize: "15px", borderRight: `2px solid ${G.grayLight}` },
  phoneInput: { flex: 1, padding: "14px 18px", border: "none", fontSize: "16px", background: "transparent", outline: "none", fontFamily: "inherit", letterSpacing: "2px" },
  btnPrimary: { padding: "14px 32px", borderRadius: "100px", fontSize: "15px", fontWeight: "700", background: G.green, color: "white", border: "none", cursor: "pointer", width: "100%", transition: "opacity 0.2s" },
  devBox: { width: "100%", maxWidth: "420px", background: "#f0fdf4", border: "1px dashed #86efac", borderRadius: "12px", padding: "14px 18px", fontSize: "13px", color: "#166534" },
};
