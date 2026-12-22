import mongoose from 'mongoose';
import { LEARNING_MODES, REQUEST_STATUSES, SKILL_CATEGORIES } from '../constants/index.js';

const skillSnapshotSchema = new mongoose.Schema(
  {
    skillName: { type: String, required: true, trim: true, maxlength: 100 },
    canonicalSlug: { type: String, required: true, lowercase: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: SKILL_CATEGORIES },
  },
  { _id: false }
);

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    offeredSkill: {
      type: skillSnapshotSchema,
      required: true,
    },
    wantedSkill: {
      type: skillSnapshotSchema,
      required: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    proposedMode: {
      type: String,
      enum: LEARNING_MODES,
      default: 'Online',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

exchangeRequestSchema.index({ recipient: 1, status: 1, createdAt: -1 });
exchangeRequestSchema.index({ sender: 1, status: 1, createdAt: -1 });
exchangeRequestSchema.index(
  {
    sender: 1,
    recipient: 1,
    'offeredSkill.canonicalSlug': 1,
    'wantedSkill.canonicalSlug': 1,
  },
  {
    unique: true,
    partialFilterExpression: { status: 'Pending' },
  }
);

exchangeRequestSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const ExchangeRequest = mongoose.model('ExchangeRequest', exchangeRequestSchema);
export default ExchangeRequest;
