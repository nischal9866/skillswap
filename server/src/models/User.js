import mongoose from 'mongoose';
import {
  ACCOUNT_STATUSES,
  DAYS_OF_WEEK,
  LEARNING_MODES,
  PROFICIENCY_LEVELS,
  SKILL_CATEGORIES,
  TIME_SLOTS,
} from '../constants/index.js';

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, enum: DAYS_OF_WEEK },
    slot: { type: String, required: true, enum: TIME_SLOTS },
  },
  { _id: false }
);

const offeredSkillSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    skillName: { type: String, required: true, trim: true, maxlength: 100 },
    canonicalSlug: { type: String, required: true, lowercase: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: SKILL_CATEGORIES },
    proficiencyLevel: { type: String, required: true, enum: PROFICIENCY_LEVELS },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    preferredFormat: { type: String, enum: LEARNING_MODES, default: 'Online' },
  },
  { timestamps: true }
);

const wantedSkillSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    skillName: { type: String, required: true, trim: true, maxlength: 100 },
    canonicalSlug: { type: String, required: true, lowercase: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: SKILL_CATEGORIES },
    currentLevel: { type: String, required: true, enum: PROFICIENCY_LEVELS },
    learningGoal: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    location: {
      city: { type: String, trim: true, maxlength: 100, default: '' },
      country: { type: String, trim: true, maxlength: 100, default: '' },
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    preferredMode: {
      type: String,
      enum: LEARNING_MODES,
      default: 'Online',
    },
    timezone: {
      type: String,
      trim: true,
      maxlength: 64,
      default: 'UTC',
    },
    availability: {
      type: [availabilitySlotSchema],
      default: [],
    },
    skillsOffered: {
      type: [offeredSkillSchema],
      default: [],
    },
    skillsWanted: {
      type: [wantedSkillSchema],
      default: [],
    },
    discoverable: {
      type: Boolean,
      default: true,
    },
    accountStatus: {
      type: String,
      enum: ACCOUNT_STATUSES,
      default: 'active',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    reputation: {
      averageRating: { type: Number, default: 0, min: 0, max: 5 },
      reviewCount: { type: Number, default: 0, min: 0 },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ discoverable: 1, accountStatus: 1 });
userSchema.index({ 'skillsOffered.canonicalSlug': 1 });
userSchema.index({ 'skillsWanted.canonicalSlug': 1 });

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);
export default User;
