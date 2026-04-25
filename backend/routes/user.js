const express = require("express");
const router = express.Router();
const { getProfile, updateProfile, saveOnboarding, updatePreferences } = require("../controllers/userController");
const { protect } = require("../middleware/auth");

// All user routes require authentication
router.use(protect);

// GET  /api/user/profile
router.get("/profile", getProfile);

// PUT  /api/user/profile
router.put("/profile", updateProfile);

// PUT  /api/user/onboarding
router.put("/onboarding", saveOnboarding);

// PUT  /api/user/preferences
router.put("/preferences", updatePreferences);

module.exports = router;
