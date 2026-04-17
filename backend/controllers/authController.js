const jwt  = require("jsonwebtoken");
const User = require("../models/User");
const { sendOTPEmail } = require("../services/emailService");

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

// ── POST /api/auth/register ───────────────────────────────
const register = async (req, res) => {
  const { name, email, password, studentId, department, year } = req.body;

  if (!name || !email || !password || !studentId || !department || !year)
    return res.status(400).json({ success: false, message: "All fields are required" });

  const exists = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { studentId: studentId.toUpperCase() }],
  });
  if (exists)
    return res.status(409).json({
      success: false,
      message:
        exists.email === email.toLowerCase()
          ? "Email already registered"
          : "Student ID already registered",
    });

  const user = await User.create({
    name,
    email:     email.toLowerCase(),
    password,
    studentId: studentId.toUpperCase(),
    department,
    year:      Number(year),
    role:      "voter",
    isApproved:"pending",
  });

  res.status(201).json({
    success: true,
    message: "Registration submitted! Awaiting admin approval.",
  });
};

// ── POST /api/auth/login ──────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: "Email and password are required" });

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password)))
    return res.status(401).json({ success: false, message: "Invalid email or password" });

  if (user.isApproved !== "approved" && user.role !== "admin")
    return res.status(403).json({
      success: false,
      message:
        user.isApproved === "pending"
          ? "Your registration is pending admin approval"
          : "Your registration was rejected. Contact admin.",
    });

  const token = signToken(user._id, user.role);
  res.json({ success: true, token, user: user.toSafeObject() });
};

// ── POST /api/auth/send-otp ───────────────────────────────
const sendOTP = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: "Email is required" });

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return res.status(404).json({ success: false, message: "No account with this email" });

  if (user.isApproved !== "approved" && user.role !== "admin")
    return res.status(403).json({ success: false, message: `Account is ${user.isApproved}` });

  const otp    = String(Math.floor(100000 + Math.random() * 900000));
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

  user.otp      = otp;
  user.otpExpiry= expiry;
  await user.save({ validateBeforeSave: false });

  // Send email (and log to console in dev)
  await sendOTPEmail(email, otp);
  if (process.env.NODE_ENV === "development")
    console.log(`🔑 OTP for ${email}: ${otp}`);

  res.json({ success: true, message: "OTP sent to your email" });
};

// ── POST /api/auth/verify-otp ─────────────────────────────
const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp)
    return res.status(400).json({ success: false, message: "Email and OTP are required" });

  const user = await User.findOne({ email: email.toLowerCase() }).select("+otp +otpExpiry");
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  if (!user.otp || user.otp !== otp || user.otpExpiry < new Date())
    return res.status(400).json({ success: false, message: "Invalid or expired OTP" });

  // Clear OTP
  user.otp       = undefined;
  user.otpExpiry = undefined;
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id, user.role);
  res.json({ success: true, token, user: user.toSafeObject() });
};

// ── GET /api/auth/me ──────────────────────────────────────
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user: user.toSafeObject() });
};

module.exports = { register, login, sendOTP, verifyOTP, getMe };
