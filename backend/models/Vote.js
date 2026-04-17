const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    voter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      default: null, // null = NOTA
    },
    isNOTA: {
      type: Boolean,
      default: false,
    },
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    castedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// One vote per voter per election
voteSchema.index({ voter: 1, election: 1 }, { unique: true });

module.exports = mongoose.model("Vote", voteSchema);
