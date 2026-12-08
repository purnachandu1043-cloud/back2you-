import mongoose from 'mongoose';

const lostReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    location: {
      type: String,
      required: true,
    },
    dateLost: {
      type: Date,
      required: true,
    },
    hiddenDetails: {
      type: String,
      // Excluded from default queries so private identifying details are not leaked in public API responses
      select: false,
    },
    status: {
      type: String,
      enum: ['active', 'matched', 'recovered'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const LostReport = mongoose.model('LostReport', lostReportSchema);

export default LostReport;
