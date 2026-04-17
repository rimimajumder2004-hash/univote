const express = require("express");
const r = express.Router();
const { getDashboard, getVoters, approveVoter, rejectVoter } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

r.use(protect, adminOnly);
r.get("/dashboard",            getDashboard);
r.get("/voters",               getVoters);
r.patch("/voters/:id/approve", approveVoter);
r.patch("/voters/:id/reject",  rejectVoter);

module.exports = r;
