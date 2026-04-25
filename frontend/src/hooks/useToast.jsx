import { useState, useCallback } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const ToastContainer = () => (
    <div style={{
      position: "fixed", top: "24px", right: "24px",
      display: "flex", flexDirection: "column", gap: "10px", zIndex: 9999,
    }}>
      {toasts.map((t) => (
        <div key={t.id} style={{
          padding: "14px 20px", borderRadius: "12px", fontSize: "14px",
          fontWeight: "600", color: "white", maxWidth: "320px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          animation: "slideIn 0.3s ease",
          background: t.type === "error" ? "#e05252" : t.type === "warning" ? "#d48c1a" : "#3a6b47",
        }}>
          {t.type === "error" ? "⚠ " : t.type === "warning" ? "ℹ " : "✓ "}{t.message}
        </div>
      ))}
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
  );

  return { show, ToastContainer };
}
