const Election   = require("../models/Election");
const Candidate  = require("../models/Candidate");
const User       = require("../models/User");

// Auto-sync statuses
const syncStatuses = async () => {
  const now = new Date();
  await Election.updateMany({ status: "upcoming", startTime: { $lte: now } }, { status: "active"  });
  await Election.updateMany({ status: "active",   endTime:   { $lte: now } }, { status: "ended"   });
};

// GET /api/elections
const getAll = async (req, res) => {
  await syncStatuses();
  const elections = await Election.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, elections });
};

// GET /api/elections/active
const getActive = async (req, res) => {
  await syncStatuses();
  const election = await Election.findOne({ status: "active" }).lean();
  if (!election)
    return res.status(404).json({ success: false, message: "No active election" });
  res.json({ success: true, election });
};

// GET /api/elections/:id
const getById = async (req, res) => {
  await syncStatuses();
  const election = await Election.findById(req.params.id).lean();
  if (!election)
    return res.status(404).json({ success: false, message: "Election not found" });
  res.json({ success: true, election });
};

// GET /api/elections/:id/results
const getResults = async (req, res) => {
  const election = await Election.findById(req.params.id).lean();
  if (!election)
    return res.status(404).json({ success: false, message: "Election not found" });

  const candidates = await Candidate.find({ election: req.params.id })
    .sort({ voteCount: -1 })
    .lean();

  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);

  const withPercent = candidates.map((c) => ({
    ...c,
    percent: totalVotes > 0 ? +((c.voteCount / totalVotes) * 100).toFixed(1) : 0,
  }));

  res.json({
    success: true,
    results: {
      election,
      candidates: withPercent,
      totalVotes,
      winner: election.status === "ended" ? withPercent[0] || null : null,
    },
  });
};

// POST /api/elections  (admin)
const create = async (req, res) => {
  const { title, description, startTime, endTime } = req.body;
  if (!title || !startTime || !endTime)
    return res.status(400).json({ success: false, message: "Title, startTime and endTime are required" });

  const now    = new Date();
  let status   = "upcoming";
  if (new Date(startTime) <= now) status = "active";
  if (new Date(endTime)   <= now) status = "ended";

  const election = await Election.create({
    title, description: description || "",
    startTime, endTime, status,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: "Election created", election });
};

// PATCH /api/elections/:id/start  (admin)
const start = async (req, res) => {
  const election = await Election.findByIdAndUpdate(
    req.params.id,
    { status: "active", startTime: new Date() },
    { new: true }
  );
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  res.json({ success: true, message: "Election started", election });
};

// PATCH /api/elections/:id/end  (admin)
const end = async (req, res) => {
  const election = await Election.findByIdAndUpdate(
    req.params.id,
    { status: "ended", endTime: new Date() },
    { new: true }
  );
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  res.json({ success: true, message: "Election ended", election });
};

// DELETE /api/elections/:id  (admin)
const remove = async (req, res) => {
  await Election.findByIdAndDelete(req.params.id);
  await Candidate.deleteMany({ election: req.params.id });
  res.json({ success: true, message: "Election deleted" });
};

module.exports = { getAll, getActive, getById, getResults, create, start, end, remove };
