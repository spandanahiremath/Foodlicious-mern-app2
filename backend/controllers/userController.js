const User = require("../models/User");

// ── GET /api/user/profile ─────────────────────────────────
const getProfile = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// ── PUT /api/user/profile ─────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const allowed = ["name", "phone", "avatar"];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/user/onboarding ──────────────────────────────
const saveOnboarding = async (req, res, next) => {
  try {
    const {
      language,
      biologicalSex,
      activityLevel,
      age,
      heightCm,
      weightKg,
      medicalConditions,
    } = req.body;

    // Simple calorie estimate (Mifflin-St Jeor approximation)
    let bmr = 1800;
    if (age && heightCm && weightKg) {
      if (biologicalSex === "Male") {
        bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
      } else {
        bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
      }
      const activityFactors = {
        "Little or No Activity": 1.2,
        "Lightly Active": 1.375,
        "Moderately Active": 1.55,
        "Very Active": 1.725,
      };
      bmr = Math.round(bmr * (activityFactors[activityLevel] || 1.55));
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        onboardingComplete: true,
        "profile.language": language,
        "profile.biologicalSex": biologicalSex,
        "profile.activityLevel": activityLevel,
        "profile.age": age,
        "profile.heightCm": heightCm,
        "profile.weightKg": weightKg,
        "profile.medicalConditions": medicalConditions || [],
        "profile.dailyCalorieGoal": bmr,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, user, dailyCalorieGoal: bmr });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/user/preferences ─────────────────────────────
const updatePreferences = async (req, res, next) => {
  try {
    const { vegMode, notifications } = req.body;
    const updates = {};
    if (vegMode !== undefined) updates["preferences.vegMode"] = vegMode;
    if (notifications !== undefined) updates["preferences.notifications"] = notifications;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.status(200).json({ success: true, preferences: user.preferences });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, saveOnboarding, updatePreferences };
