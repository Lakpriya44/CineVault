import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    film: { type: mongoose.Schema.Types.ObjectId, ref: 'Film', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

// One review per person per film; rating again to edit it.
reviewSchema.index({ film: 1, user: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
