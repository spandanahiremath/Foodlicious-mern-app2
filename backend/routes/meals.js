const express = require("express");
const router = express.Router();
const { getMeals, searchMeals, getMealById, createMeal, seedMeals } = require("../controllers/mealController");
const { protect } = require("../middleware/auth");

// GET  /api/meals             — list meals (public)
router.get("/", getMeals);

// GET  /api/meals/search?q=.. — search (public)
router.get("/search", searchMeals);

// GET  /api/meals/:id         — single meal (public)
router.get("/:id", getMealById);

// POST /api/meals             — create meal (protected; admin in real app)
router.post("/", protect, createMeal);

// POST /api/meals/seed        — seed DB for development
router.post("/seed", seedMeals);

module.exports = router;
