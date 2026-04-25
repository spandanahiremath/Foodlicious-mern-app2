const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { signToken } = require("../middleware/auth");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ── Helper: build the response payload ───────────────────
const sendAuthResponse = (res, user, statusCode = 200) => {
  const token = signToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      onboardingComplete: user.onboardingComplete,
      profile: user.profile,
      preferences: user.preferences,
      subscription: user.subscription,
      streak: user.streak,
    },
  });
};

// ── POST /api/auth/google ─────────────────────────────────
// Receives the Google ID token from the frontend,
// verifies it server-side with Google, then either
// creates a new user or returns the existing one.
const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ success: false, message: "Google credential is required" });
    }

    // 1. Verify the Google ID token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture: avatar } = payload;

    if (!email) {
      return res.status(400).json({ success: false, message: "Could not retrieve email from Google" });
    }

    // 2. Find or create user
    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    let isNewUser = false;

    if (!user) {
      // First-time Google login → create account
      user = await User.create({ googleId, name, email, avatar });
      isNewUser = true;
    } else if (!user.googleId) {
      // Existing email account — link Google ID
      user.googleId = googleId;
      user.avatar = avatar || user.avatar;
      await user.save();
    }

    // 3. Update last active
    user.lastActive = new Date();
    await user.save();

    sendAuthResponse(res, user, isNewUser ? 201 : 200);
  } catch (error) {
    next(error);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────
// Returns the current authenticated user (JWT required)
const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// ── POST /api/auth/logout ─────────────────────────────────
// JWT is stateless; client just deletes the token.
// This endpoint exists for completeness / future token blacklisting.
const logout = (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

module.exports = { googleAuth, getMe, logout };
