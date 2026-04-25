import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { userAPI } from "../api";
import { useToast } from "../hooks/useToast";

const G = {
  green: "#3a6b47",
  greenPale: "#e8f5ec",
  greenXpale: "#f2faf4",
  cream: "#faf8f3",
  dark: "#1c2b20",
  gray: "#6b7a6f",
  grayLight: "#dde8e0",
  white: "#ffffff",
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { show, ToastContainer } = useToast();

  const [loading, setLoading] = useState(false);

  // Safe user fallback (prevents blank screen crashes)
  const profileUser = {
    name: user?.name || "Guest User",
    email: user?.email || "guest@foodlicious.com",
    phone: user?.phone || "+91 9876543210",
    streak: user?.streak ?? 0,
    preferences: {
      vegMode: user?.preferences?.vegMode ?? false,
      notifications: user?.preferences?.notifications ?? true,
    },
    profile: {
      age: user?.profile?.age ?? "-",
      heightCm: user?.profile?.heightCm ?? "-",
      weightKg: user?.profile?.weightKg ?? "-",
      activityLevel: user?.profile?.activityLevel ?? "Not set",
      language: user?.profile?.language ?? "English",
      biologicalSex: user?.profile?.biologicalSex ?? "Not set",
      dailyCalorieGoal: user?.profile?.dailyCalorieGoal ?? "-",
      medicalConditions: user?.profile?.medicalConditions ?? [],
    },
    subscription: {
      plan: user?.subscription?.plan ?? "free",
    },
  };

  const [vegMode, setVegMode] = useState(profileUser.preferences.vegMode);
  const [notifs, setNotifs] = useState(profileUser.preferences.notifications);

  // Sync state when user loads/changes
  useEffect(() => {
    setVegMode(profileUser.preferences.vegMode);
    setNotifs(profileUser.preferences.notifications);
  }, [user]);

  const handlePrefToggle = async (key, val) => {
    if (key === "vegMode") setVegMode(val);
    else setNotifs(val);

    try {
      setLoading(true);

      const payload = {
        vegMode: key === "vegMode" ? val : vegMode,
        notifications: key === "notifications" ? val : notifs,
      };

      const { data } = await userAPI.updatePreferences(payload);

      updateUser((prev) => ({
        ...prev,
        preferences: {
          ...prev?.preferences,
          ...data?.preferences,
        },
      }));

      show("Preferences updated!");
    } catch (err) {
      console.error(err);
      show("Could not save preference.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error(err);
      show("Logout failed.", "error");
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "40px", background: G.cream }}>
      <ToastContainer />

      {/* Header */}
      <h1 style={{ fontSize: "32px", marginBottom: "20px" }}>
        Welcome, {profileUser.name}
      </h1>

      {/* Profile Info */}
      <div
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>Profile Info</h2>

        <p>Email: {profileUser.email}</p>
        <p>Phone: {profileUser.phone}</p>
        <p>Age: {profileUser.profile.age}</p>
        <p>Height: {profileUser.profile.heightCm} cm</p>
        <p>Weight: {profileUser.profile.weightKg} kg</p>
        <p>Activity: {profileUser.profile.activityLevel}</p>
        <p>Language: {profileUser.profile.language}</p>
        <p>Plan: {profileUser.subscription.plan}</p>
      </div>

      {/* Preferences */}
      <div
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "20px",
        }}
      >
        <h2>Preferences</h2>

        <p>Veg Mode: {vegMode ? "ON" : "OFF"}</p>
        <button
          disabled={loading}
          onClick={() =>
            handlePrefToggle("vegMode", !vegMode)
          }
        >
          Toggle Veg Mode
        </button>

        <p style={{ marginTop: "10px" }}>
          Notifications: {notifs ? "ON" : "OFF"}
        </p>
        <button
          disabled={loading}
          onClick={() =>
            handlePrefToggle(
              "notifications",
              !notifs
            )
          }
        >
          Toggle Notifications
        </button>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          marginTop: "30px",
          padding: "12px 20px",
          background: G.green,
          color: "white",
          border: "none",
          borderRadius: "10px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}