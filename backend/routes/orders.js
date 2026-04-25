const express = require("express");
const router = express.Router();
const { createOrder, getMyOrders, getOrderById, reviewOrder } = require("../controllers/orderController");
const { protect } = require("../middleware/auth");

// All order routes require authentication
router.use(protect);

// POST /api/orders
router.post("/", createOrder);

// GET  /api/orders
router.get("/", getMyOrders);

// GET  /api/orders/:id
router.get("/:id", getOrderById);

// PUT  /api/orders/:id/review
router.put("/:id/review", reviewOrder);

module.exports = router;
