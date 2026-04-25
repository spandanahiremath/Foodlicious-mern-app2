const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // ── Google OAuth fields ──────────────────────────────
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows null for email/password users
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },

    // ── Onboarding / health profile ──────────────────────
    onboardingComplete: {
      type: Boolean,
      default: false,
    },
    profile: {
      language: { type: String, default: "English" },
      biologicalSex: { type: String, enum: ["Male", "Female", "Other"], default: "Other" },
      activityLevel: {
        type: String,
        enum: ["Little or No Activity", "Lightly Active", "Moderately Active", "Very Active"],
        default: "Moderately Active",
      },
      age: { type: Number, default: null },
      heightCm: { type: Number, default: null },
      weightKg: { type: Number, default: null },
      medicalConditions: [{ type: String }],
      dailyCalorieGoal: { type: Number, default: 2000 },
    },

    // ── Preferences ──────────────────────────────────────
    preferences: {
      vegMode: { type: Boolean, default: false },
      notifications: { type: Boolean, default: true },
    },

    // ── Subscription ─────────────────────────────────────
    subscription: {
      plan: { type: String, enum: ["free", "pro"], default: "free" },
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null },
    },

    // ── Stats ────────────────────────────────────────────
    streak: { type: Number, default: 0 },
    lastActive: { type: Date, default: Date.now },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
  }
);

// Virtual: full profile URL
userSchema.virtual("profileUrl").get(function () {
  return `/api/user/${this._id}`;
});

module.exports = mongoose.model("User", userSchema);
