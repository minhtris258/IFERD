// src/models/Tag.js
import mongoose from 'mongoose';

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export const Tag = mongoose.models.Tag || mongoose.model('Tag', tagSchema);
export default Tag;