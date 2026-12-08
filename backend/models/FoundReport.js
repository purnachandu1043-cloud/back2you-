import mongoose from 'mongoose';

const foundReportSchema = new mongoose.Schema(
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
    dateFound: {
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
      enum: ['active', 'matched', 'returned'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const FoundReport = mongoose.model('FoundReport', foundReportSchema);

export default FoundReport;
