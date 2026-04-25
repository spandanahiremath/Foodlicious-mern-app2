const Order = require("../models/Order");
const Meal = require("../models/Meal");

// ── POST /api/orders ──────────────────────────────────────
const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body; // [{ mealId, quantity }]

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: "No items provided" });
    }

    // Fetch meal prices from DB (never trust client-side prices)
    let totalAmount = 0;
    const orderItems = await Promise.all(
      items.map(async ({ mealId, quantity }) => {
        const meal = await Meal.findById(mealId);
        if (!meal) throw Object.assign(new Error(`Meal ${mealId} not found`), { statusCode: 404 });
        const priceAtOrder = meal.price;
        totalAmount += priceAtOrder * quantity;
        return { meal: meal._id, quantity, priceAtOrder };
      })
    );

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      status: "confirmed",
    });

    // Populate meal names for the response
    await order.populate("items.meal", "name emoji category");

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/orders ───────────────────────────────────────
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.meal", "name emoji nutrition")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/orders/:id ───────────────────────────────────
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("items.meal");
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorised" });
    }
    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/orders/:id/review ────────────────────────────
const reviewOrder = async (req, res, next) => {
  try {
    const { rating, feedback } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorised" });
    }

    order.rating = rating;
    order.feedback = feedback || "";
    order.status = "delivered";
    order.deliveredAt = new Date();
    await order.save();

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, getOrderById, reviewOrder };
