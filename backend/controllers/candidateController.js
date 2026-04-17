const Candidate = require("../models/Candidate");
const Election  = require("../models/Election");

// GET /api/candidates?election=id
const getAll = async (req, res) => {
  const filter = {};
  if (req.query.election) filter.election = req.query.election;
  const candidates = await Candidate.find(filter).sort({ voteCount: -1 }).lean();
  res.json({ success: true, candidates });
};

// POST /api/candidates  (admin)
const create = async (req, res) => {
  const { name, position, department, year, studentId, manifesto, symbol, election } = req.body;

  if (!name || !position || !department || !year || !studentId || !election)
    return res.status(400).json({ success: false, message: "All fields are required" });

  const electionDoc = await Election.findById(election);
  if (!electionDoc)
    return res.status(404).json({ success: false, message: "Election not found" });
  if (electionDoc.status === "ended")
    return res.status(400).json({ success: false, message: "Cannot add candidates to an ended election" });

  const candidate = await Candidate.create({
    name, position, department,
    year: Number(year), studentId: studentId.toUpperCase(),
    manifesto: manifesto || "",
    symbol:    symbol    || "🌟",
    election,
  });

  res.status(201).json({ success: true, message: "Candidate added", candidate });
};

// DELETE /api/candidates/:id  (admin)
const remove = async (req, res) => {
  const candidate = await Candidate.findByIdAndDelete(req.params.id);
  if (!candidate)
    return res.status(404).json({ success: false, message: "Candidate not found" });
  res.json({ success: true, message: "Candidate removed" });
};

module.exports = { getAll, create, remove };
