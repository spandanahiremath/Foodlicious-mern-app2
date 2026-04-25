import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authAPI } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // ✅ Restore instantly from localStorage (IMPORTANT FIX)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("fl_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("fl_token")
  );

  const [loading, setLoading] = useState(true);

  // ── Save session ───────────────────────────────
  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem("fl_token", newToken);
    localStorage.setItem("fl_user", JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  }, []);

  // ── Clear session ──────────────────────────────
  const clearSession = useCallback(() => {
    localStorage.removeItem("fl_token");
    localStorage.removeItem("fl_user");

    setToken(null);
    setUser(null);
  }, []);

  // ── Verify session on mount ────────────────────
  useEffect(() => {
    const verify = async () => {
      const storedToken = localStorage.getItem("fl_token");

      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await authAPI.getMe();

        if (data?.user) {
          setUser(data.user);
          localStorage.setItem(
            "fl_user",
            JSON.stringify(data.user)
          );
        } else {
          clearSession();
        }
      } catch (err) {
        console.error("Auth verify failed:", err);
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [clearSession]);

  // ── Google login ──────────────────────────────
  const loginWithGoogle = useCallback(
    async (credential) => {
      const { data } =
        await authAPI.googleLogin(credential);

      saveSession(data.token, data.user);
      return data.user;
    },
    [saveSession]
  );

  // ── Logout ─────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn("Logout API failed:", err);
    } finally {
      clearSession();
    }
  }, [clearSession]);

  // ── Update user safely ─────────────────────────
  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const next = {
        ...(prev || {}),
        ...updates,
      };

      localStorage.setItem(
        "fl_user",
        JSON.stringify(next)
      );

      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        loginWithGoogle,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used inside <AuthProvider>"
    );
  }

  return ctx;
};