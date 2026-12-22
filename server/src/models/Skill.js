import mongoose from 'mongoose';
import { SKILL_CATEGORIES } from '../constants/index.js';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
    },
    aliases: {
      type: [String],
      default: [],
      set: (values) =>
        Array.from(new Set((values || []).map((v) => String(v).trim().toLowerCase()).filter(Boolean))),
    },
    isSeeded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ category: 1, name: 1 });
skillSchema.index({ aliases: 1 });

skillSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Skill = mongoose.model('Skill', skillSchema);
export default Skill;
