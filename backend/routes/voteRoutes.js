const express = require("express");
const r = express.Router();
const { castVote, getStatus } = require("../controllers/voteController");
const { protect, approvedOnly } = require("../middleware/authMiddleware");

r.post("/cast",  protect, approvedOnly, castVote);
r.get("/status", protect, getStatus);

module.exports = r;
