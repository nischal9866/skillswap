export const SKILL_CATEGORIES = [
  'Programming and Technology',
  'Design and Creativity',
  'Business and Entrepreneurship',
  'Languages',
  'Mathematics and Science',
  'Music and Arts',
  'Photography and Video',
  'Marketing',
  'Personal Development',
  'Fitness and Sports',
  'Cooking and Lifestyle',
];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const PROFICIENCY_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};

export const LEARNING_MODES = ['Online', 'In-Person', 'Hybrid'];

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening'];

export const ACCOUNT_STATUSES = ['active', 'suspended', 'blocked'];

export const REQUEST_STATUSES = ['Pending', 'Accepted', 'Declined', 'Cancelled', 'Expired'];

export const SESSION_STATUSES = ['Proposed', 'Confirmed', 'Completed', 'Cancelled'];

export const MATCHING_WEIGHTS = {
  reciprocalCompatibility: 40,
  proficiencySuitability: 20,
  availabilityCompatibility: 15,
  learningFormatCompatibility: 10,
  languageCompatibility: 10,
  reputationReliability: 5,
};

export const REQUEST_TRANSITIONS = {
  Pending: ['Accepted', 'Declined', 'Cancelled', 'Expired'],
  Accepted: [],
  Declined: [],
  Cancelled: [],
  Expired: [],
};

export const SESSION_TRANSITIONS = {
  Proposed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};
