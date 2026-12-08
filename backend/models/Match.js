import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    lostReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LostReport',
      required: true,
    },
    foundReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoundReport',
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    evidence: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['pending', 'potential', 'verified', 'rejected', 'recovered'],
      default: 'pending',
    },
    verificationQuestions: {
      type: [String],
      default: [],
    },
    verifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate match records for the same lost/found report pair
matchSchema.index({ lostReport: 1, foundReport: 1 }, { unique: true });

const Match = mongoose.model('Match', matchSchema);

export default Match;
