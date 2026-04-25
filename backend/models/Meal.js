const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    emoji: { type: String, default: "🍽️" },
    category: {
      type: String,
      enum: ["Breakfast", "Lunch", "Dinner", "Snack", "Vegan", "Quick"],
      default: "Lunch",
    },
    tags: [{ type: String }],

    // ── Nutrition ────────────────────────────────────────
    nutrition: {
      calories: { type: Number, required: true },
      protein: { type: Number, default: 0 },   // grams
      carbs: { type: Number, default: 0 },
      fat: { type: Number, default: 0 },
      fiber: { type: Number, default: 0 },
    },

    servingSize: { type: String, default: "1 serving (300g)" },
    prepTimeMin: { type: Number, default: 20 },

    ingredients: [{ type: String }],
    isVeg: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },

    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },

    price: { type: Number, default: 249 }, // in INR
  },
  { timestamps: true }
);

// Text index for search
mealSchema.index({ name: "text", description: "text", tags: "text" });

module.exports = mongoose.model("Meal", mealSchema);
