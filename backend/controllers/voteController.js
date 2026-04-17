const Vote      = require("../models/Vote");
const Candidate = require("../models/Candidate");
const Election  = require("../models/Election");
const User      = require("../models/User");

// POST /api/vote/cast
const castVote = async (req, res) => {
  const { candidateId, electionId } = req.body;
  const voterId = req.user._id;
  const isNOTA  = candidateId === "nota";

  if (!electionId)   return res.status(400).json({ success: false, message: "electionId is required" });
  if (!candidateId)  return res.status(400).json({ success: false, message: "candidateId is required" });

  // 1. Check election exists and is active
  const election = await Election.findById(electionId);
  if (!election) return res.status(404).json({ success: false, message: "Election not found" });
  if (election.status !== "active")
    return res.status(400).json({ success: false, message: `Election is ${election.status}` });

  // 2. Check double voting
  const alreadyVoted = await Vote.findOne({ voter: voterId, election: electionId });
  if (alreadyVoted)
    return res.status(409).json({ success: false, message: "You have already voted in this election" });

  // 3. Validate candidate (if not NOTA)
  let candidate = null;
  if (!isNOTA) {
    candidate = await Candidate.findOne({ _id: candidateId, election: electionId });
    if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found" });
  }

  // 4. Save vote
  await Vote.create({
    voter:     voterId,
    candidate: isNOTA ? null : candidateId,
    isNOTA,
    election:  electionId,
  });

  // 5. Update counts
  if (!isNOTA) await Candidate.findByIdAndUpdate(candidateId, { $inc: { voteCount: 1 } });
  await Election.findByIdAndUpdate(electionId, { $inc: { totalVotesCast: 1 } });
  await User.findByIdAndUpdate(voterId, { hasVoted: true, votedAt: new Date() });

  res.status(201).json({
    success: true,
    message: "Vote cast successfully!",
    votedFor: isNOTA ? "NOTA" : candidate?.name,
  });
};

// GET /api/vote/status?electionId=id
const getStatus = async (req, res) => {
  const { electionId } = req.query;
  const vote = await Vote.findOne({ voter: req.user._id, election: electionId });
  res.json({ success: true, hasVoted: !!vote });
};

module.exports = { castVote, getStatus };
