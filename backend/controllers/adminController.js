const User     = require("../models/User");
const Election = require("../models/Election");
const Vote     = require("../models/Vote");
const { sendApprovalEmail } = require("../services/emailService");

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  const [totalVoters, approved, pending, rejected, totalElections, totalVotes] =
    await Promise.all([
      User.countDocuments({ role: "voter" }),
      User.countDocuments({ role: "voter", isApproved: "approved" }),
      User.countDocuments({ role: "voter", isApproved: "pending" }),
      User.countDocuments({ role: "voter", isApproved: "rejected" }),
      Election.countDocuments(),
      Vote.countDocuments(),
    ]);

  const pendingVoters = await User.find({ role: "voter", isApproved: "pending" })
    .sort({ createdAt: -1 })
    .select("name email studentId department year createdAt")
    .lean();

  res.json({
    success: true,
    stats: { totalVoters, approved, pending, rejected, totalElections, totalVotes },
    pendingVoters,
  });
};

// GET /api/admin/voters
const getVoters = async (req, res) => {
  const { status } = req.query;
  const filter = { role: "voter" };
  if (status) filter.isApproved = status;
  const voters = await User.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, voters });
};

// PATCH /api/admin/voters/:id/approve
const approveVoter = async (req, res) => {
  const voter = await User.findByIdAndUpdate(
    req.params.id,
    { isApproved: "approved" },
    { new: true }
  );
  if (!voter) return res.status(404).json({ success: false, message: "Voter not found" });
  sendApprovalEmail(voter.email, voter.name, "approved").catch(console.error);
  res.json({ success: true, message: `${voter.name} approved` });
};

// PATCH /api/admin/voters/:id/reject
const rejectVoter = async (req, res) => {
  const voter = await User.findByIdAndUpdate(
    req.params.id,
    { isApproved: "rejected" },
    { new: true }
  );
  if (!voter) return res.status(404).json({ success: false, message: "Voter not found" });
  sendApprovalEmail(voter.email, voter.name, "rejected").catch(console.error);
  res.json({ success: true, message: `${voter.name} rejected` });
};

module.exports = { getDashboard, getVoters, approveVoter, rejectVoter };
