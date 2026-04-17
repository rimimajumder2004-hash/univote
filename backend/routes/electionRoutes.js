const express = require("express");
const r = express.Router();
const { getAll, getActive, getById, getResults, create, start, end, remove } = require("../controllers/electionController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

r.get("/",          protect, getAll);
r.get("/active",    protect, getActive);
r.get("/:id",       protect, getById);
r.get("/:id/results", protect, getResults);

r.post("/",              protect, adminOnly, create);
r.patch("/:id/start",    protect, adminOnly, start);
r.patch("/:id/end",      protect, adminOnly, end);
r.delete("/:id",         protect, adminOnly, remove);

module.exports = r;
