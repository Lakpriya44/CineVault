import mongoose from 'mongoose';

const filmSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    year: { type: Number, required: true },
    director: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    runtime: { type: Number, required: true }, // minutes
    description: { type: String, default: '' },
    poster: { type: String, default: '' }, // short label printed on the poster tile
    accent: { type: String, default: '#c5a46d' }, // poster colour
  },
  { timestamps: true }
);

export default mongoose.model('Film', filmSchema);
