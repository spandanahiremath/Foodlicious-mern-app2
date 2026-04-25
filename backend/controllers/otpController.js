const Otp = require("../models/Otp");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate random 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// SEND OTP
exports.sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    const otp = generateOTP();

    // Save OTP in DB (valid for 10 minutes)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await Otp.create({
      phone,
      otp,
      expiresAt,
    });

    // ⚠️ DEV MODE: send OTP in response (no SMS yet)
    res.json({
      message: "OTP sent successfully",
      otp, // remove this in production
    });

  } catch (error) {
    console.error("Send OTP error:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

// VERIFY OTP
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone and OTP are required" });
    }

    const record = await Otp.findOne({ phone }).sort({ createdAt: -1 });

    if (!record) {
      return res.status(400).json({ message: "OTP not found" });
    }

    if (record.expiresAt < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    if (record.otp !== otp) {
      record.attempts += 1;
      await record.save();
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // OTP correct → find or create user
    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({ phone });
    }

    // Create JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user,
    });

  } catch (error) {
    console.error("Verify OTP error:", error);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
};