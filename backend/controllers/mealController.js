const Meal = require("../models/Meal");

// ── GET /api/meals ────────────────────────────────────────
// Supports ?category=Lunch&veg=true&limit=10&page=1
const getMeals = async (req, res, next) => {
  try {
    const { category, veg, featured, limit = 20, page = 1 } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (veg === "true") filter.isVeg = true;
    if (featured === "true") filter.isFeatured = true;

    const skip = (Number(page) - 1) * Number(limit);

    const [meals, total] = await Promise.all([
      Meal.find(filter).sort({ isFeatured: -1, rating: -1 }).skip(skip).limit(Number(limit)),
      Meal.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      meals,
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/meals/search?q=chicken ──────────────────────
const searchMeals = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ success: false, message: "Search query must be at least 2 characters" });
    }

    const meals = await Meal.find(
      { $text: { $search: q } },
      { score: { $meta: "textScore" } }
    ).sort({ score: { $meta: "textScore" } }).limit(15);

    res.status(200).json({ success: true, count: meals.length, meals });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/meals/:id ────────────────────────────────────
const getMealById = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ success: false, message: "Meal not found" });
    res.status(200).json({ success: true, meal });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/meals ───────────────────────────────────────
// (Admin only in production — no admin middleware added here for simplicity)
const createMeal = async (req, res, next) => {
  try {
    const meal = await Meal.create(req.body);
    res.status(201).json({ success: true, meal });
  } catch (error) {
    next(error);
  }
};

// ── Seed meals (dev helper) ───────────────────────────────
const seedMeals = async (req, res, next) => {
  try {
    await Meal.deleteMany({});
    const meals = [
      { name: "French Omelet", emoji: "🍳", category: "Breakfast", tags: ["eggs","protein","quick"], nutrition: { calories: 210, protein: 14, carbs: 3, fat: 16 }, servingSize: "1 omelet (120g)", prepTimeMin: 15, ingredients: ["3 eggs","butter","salt","pepper","fresh herbs"], isVeg: true, isFeatured: false, rating: 4.6, price: 149 },
      { name: "Vegan Oats & Fruits", emoji: "🥣", category: "Breakfast", tags: ["oats","vegan","fiber"], nutrition: { calories: 368, protein: 10, carbs: 62, fat: 8 }, servingSize: "1 bowl (350g)", prepTimeMin: 10, ingredients: ["rolled oats","banana","berries","almond milk","chia seeds"], isVeg: true, isFeatured: true, rating: 4.8, price: 199 },
      { name: "Chicken Chop Suey", emoji: "🍗", category: "Lunch", tags: ["chicken","protein","asian"], nutrition: { calories: 368, protein: 32, carbs: 22, fat: 16 }, servingSize: "1 serving (380g)", prepTimeMin: 25, ingredients: ["chicken breast","mixed vegetables","soy sauce","ginger","garlic"], isVeg: false, isFeatured: true, rating: 4.7, price: 299 },
      { name: "Chickpea & Rice Bowl", emoji: "🥗", category: "Lunch", tags: ["vegan","protein","fiber"], nutrition: { calories: 635, protein: 22, carbs: 98, fat: 14 }, servingSize: "1 bowl (480g)", prepTimeMin: 20, ingredients: ["brown rice","chickpeas","tomatoes","spinach","cumin","lemon"], isVeg: true, isFeatured: false, rating: 4.5, price: 249 },
      { name: "Chicken With Garlic & Parsley Potatoes", emoji: "🍗", category: "Dinner", tags: ["chicken","protein","potatoes"], nutrition: { calories: 435, protein: 37, carbs: 38, fat: 14 }, servingSize: "1 serving (380g)", prepTimeMin: 30, ingredients: ["chicken breast","baby potatoes","garlic","parsley","olive oil","lemon"], isVeg: false, isFeatured: true, rating: 4.9, price: 349 },
      { name: "Dal Makhani", emoji: "🍛", category: "Dinner", tags: ["indian","vegetarian","lentils"], nutrition: { calories: 320, protein: 14, carbs: 46, fat: 8 }, servingSize: "1 bowl (300g)", prepTimeMin: 35, ingredients: ["black lentils","kidney beans","butter","cream","tomatoes","spices"], isVeg: true, isFeatured: true, rating: 4.8, price: 249 },
      { name: "Greek Salad", emoji: "🥗", category: "Lunch", tags: ["vegan","fresh","quick"], nutrition: { calories: 180, protein: 6, carbs: 12, fat: 12 }, servingSize: "1 bowl (280g)", prepTimeMin: 10, ingredients: ["cucumber","tomatoes","olives","feta","red onion","olive oil"], isVeg: true, isFeatured: false, rating: 4.4, price: 199 },
      { name: "Palak Paneer", emoji: "🍲", category: "Dinner", tags: ["indian","vegetarian","iron"], nutrition: { calories: 340, protein: 14, carbs: 18, fat: 22 }, servingSize: "1 serving (320g)", prepTimeMin: 30, ingredients: ["spinach","paneer","onions","tomatoes","cream","spices"], isVeg: true, isFeatured: false, rating: 4.7, price: 279 },
    ];
    const created = await Meal.insertMany(meals);
    res.status(201).json({ success: true, message: `${created.length} meals seeded`, meals: created });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMeals, searchMeals, getMealById, createMeal, seedMeals };
