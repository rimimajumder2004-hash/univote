// ── candidateRoutes.js ────────────────────────────────────
const express = require("express");
const cr = express.Router();
const { getAll, create, remove } = require("../controllers/candidateController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

cr.get("/",    protect, getAll);
cr.post("/",   protect, adminOnly, create);
cr.delete("/:id", protect, adminOnly, remove);

module.exports = cr;
