// ── authRoutes.js ─────────────────────────────────────────
const express = require("express");
const r = express.Router();
const { register, login, sendOTP, verifyOTP, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

r.post("/register",   register);
r.post("/login",      login);
r.post("/send-otp",   sendOTP);
r.post("/verify-otp", verifyOTP);
r.get("/me",          protect, getMe);

module.exports = r;
