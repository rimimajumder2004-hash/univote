require("dotenv").config();
require("express-async-errors");

const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const rateLimit  = require("express-rate-limit");
const connectDB  = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

// ── Security ──────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// ── Rate limiting ─────────────────────────────────────────
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: "Too many requests. Try again in 15 minutes." } }));
app.use("/api",      rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

// ── Health check ──────────────────────────────────────────
app.get("/", (req, res) => res.json({ success: true, message: "🗳️ UniVote API is running!" }));

// ── Routes ────────────────────────────────────────────────
app.use("/api/auth",       require("./routes/authRoutes"));
app.use("/api/elections",  require("./routes/electionRoutes"));
app.use("/api/candidates", require("./routes/candidateRoutes"));
app.use("/api/vote",       require("./routes/voteRoutes"));
app.use("/api/admin",      require("./routes/adminRoutes"));

// ── Error handlers ────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log("\n╔══════════════════════════════════╗");
    console.log("║    🗳️  UniVote Backend Server     ║");
    console.log("╠══════════════════════════════════╣");
    console.log(`║  Port : ${PORT}                      ║`);
    console.log(`║  Mode : ${(process.env.NODE_ENV || "development").padEnd(22)}║`);
    console.log("╚══════════════════════════════════╝\n");
  });
};

start();

process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err.message);
  process.exit(1);
});
