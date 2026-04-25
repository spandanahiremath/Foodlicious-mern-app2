const express = require("express");
const router = express.Router();
const { googleAuth, getMe, logout } = require("../controllers/authController");
const { sendOTP, verifyOTP } = require("../controllers/otpController");
const { protect } = require("../middleware/auth");

// POST   /api/auth/google       — Google OAuth login
router.post("/google", googleAuth);

// POST   /api/auth/send-otp     — Send OTP to phone number
router.post("/send-otp", sendOTP);

// POST   /api/auth/verify-otp   — Verify OTP and login
router.post("/verify-otp", verifyOTP);

// GET    /api/auth/me            — Get current user (JWT required)
router.get("/me", protect, getMe);

// POST   /api/auth/logout        — Logout
router.post("/logout", protect, logout);

// GET    /api/auth/debug         — Shows env config status (dev only)
router.get("/debug", (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(404).json({ message: "Not found" });
  }
  res.json({
    googleClientIdSet: !!process.env.GOOGLE_CLIENT_ID,
    googleClientIdPrefix: process.env.GOOGLE_CLIENT_ID?.slice(0, 20) + "...",
    jwtSecretSet: !!process.env.JWT_SECRET,
    mongoConnected: require("mongoose").connection.readyState === 1,
    nodeEnv: process.env.NODE_ENV,
    port: process.env.PORT,
  });
});

module.exports = router;
