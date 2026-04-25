require("dotenv").config();

// 🔥 DEBUG: check if env is loading
console.log("MONGO_URI:", process.env.MONGO_URI);

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const authRoutes  = require("./routes/auth");
const userRoutes  = require("./routes/user");
const mealRoutes  = require("./routes/meals");
const orderRoutes = require("./routes/orders");

// 🔥 Connect to MongoDB
connectDB();

const app = express();

// 🔥 CORS (safe for localhost)
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

// 🔥 Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false }));

// 🔥 Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// 🔥 Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use("/api", limiter);

// 🔥 Health check
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "API is running" });
});

// 🔥 Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/orders", orderRoutes);

// 🔥 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// 🔥 Global error handler
app.use(errorHandler);

// 🔥 Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
});