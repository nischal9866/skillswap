import User from '../models/User.js';
import { DAYS_OF_WEEK, MATCHING_WEIGHTS, PROFICIENCY_RANK } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

const SLOT_BASE_HOUR = {
  Morning: 9,
  Afternoon: 14,
  Evening: 19,
};

function getTimezoneOffsetHours(timezone = 'UTC') {
  try {
    const now = new Date();
    const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    return Math.round((tzDate.getTime() - utcDate.getTime()) / (60 * 60 * 1000));
  } catch {
    return 0;
  }
}

function toUtcWeeklyHours(availability = [], timezone = 'UTC') {
  const offset = getTimezoneOffsetHours(timezone);
  return availability.map((item) => {
    const dayIdx = DAYS_OF_WEEK.indexOf(item.day);
    const localHour = SLOT_BASE_HOUR[item.slot] ?? 12;
    const rawHour = dayIdx * 24 + localHour - offset;
    return ((rawHour % 168) + 168) % 168;
  });
}

function circularHourDiff(h1, h2) {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 168 - diff);
}

/**
 * Identifies reciprocal skill pairings between currentUser and candidate.
 */
export function findReciprocalSkillMatches(currentUser, candidate) {
  const offeredByCandidate = new Map(
    (candidate.skillsOffered || []).map((s) => [s.canonicalSlug, s])
  );
  const wantedByCandidate = new Map(
    (candidate.skillsWanted || []).map((s) => [s.canonicalSlug, s])
  );

  const partnerTeachesMe = [];
  for (const wanted of currentUser.skillsWanted || []) {
    const offered = offeredByCandidate.get(wanted.canonicalSlug);
    if (offered) {
      partnerTeachesMe.push({
        canonicalSlug: wanted.canonicalSlug,
        skillName: offered.skillName || wanted.skillName,
        category: offered.category || wanted.category,
        teacherLevel: offered.proficiencyLevel,
        learnerLevel: wanted.currentLevel,
        teachingFormat: offered.preferredFormat,
      });
    }
  }

  const iTeachPartner = [];
  for (const offered of currentUser.skillsOffered || []) {
    const wanted = wantedByCandidate.get(offered.canonicalSlug);
    if (wanted) {
      iTeachPartner.push({
        canonicalSlug: offered.canonicalSlug,
        skillName: offered.skillName,
        category: offered.category,
        teacherLevel: offered.proficiencyLevel,
        learnerLevel: wanted.currentLevel,
        teachingFormat: offered.preferredFormat,
      });
    }
  }

  return {
    isReciprocal: partnerTeachesMe.length > 0 && iTeachPartner.length > 0,
    partnerTeachesMe,
    iTeachPartner,
  };
}

function scorePairProficiency(teacherLevel, learnerLevel) {
  const gap = (PROFICIENCY_RANK[teacherLevel] || 1) - (PROFICIENCY_RANK[learnerLevel] || 1);
  if (gap >= 1) return 10;
  if (gap === 0) return 7;
  return 3;
}

function scoreModeCompatibility(modeA, modeB) {
  if (!modeA || !modeB) return 6;
  if (modeA === modeB || modeA === 'Hybrid' || modeB === 'Hybrid') return 10;
  return 2;
}

/**
 * Deterministic, explainable heuristic scoring (0-100) for a candidate partner.
 */
export function evaluatePartnerCompatibility(currentUser, candidate, weights = MATCHING_WEIGHTS) {
  const { isReciprocal, partnerTeachesMe, iTeachPartner } = findReciprocalSkillMatches(
    currentUser,
    candidate
  );

  if (!isReciprocal) {
    return {
      isReciprocal: false,
      score: 0,
      breakdown: {
        reciprocalCompatibility: 0,
        proficiencySuitability: 0,
        availabilityCompatibility: 0,
        learningFormatCompatibility: 0,
        languageCompatibility: 0,
        reputationReliability: 0,
      },
      partnerTeachesMe,
      iTeachPartner,
      sharedLanguages: [],
      overlappingSlotsCount: 0,
      matchReasons: [],
    };
  }

  // 1. Reciprocal skill compatibility (40 pts)
  const dir1Coverage = Math.min(1, partnerTeachesMe.length / Math.max(1, (currentUser.skillsWanted || []).length));
  const dir2Coverage = Math.min(1, iTeachPartner.length / Math.max(1, (candidate.skillsWanted || []).length));
  const reciprocalCompatibility = Math.min(
    weights.reciprocalCompatibility,
    16 + Math.round(4 * dir1Coverage) + 16 + Math.round(4 * dir2Coverage)
  );

  // 2. Skill proficiency suitability (20 pts)
  const bestDir1 = Math.max(...partnerTeachesMe.map((p) => scorePairProficiency(p.teacherLevel, p.learnerLevel)));
  const bestDir2 = Math.max(...iTeachPartner.map((p) => scorePairProficiency(p.teacherLevel, p.learnerLevel)));
  const proficiencySuitability = Math.min(weights.proficiencySuitability, bestDir1 + bestDir2);

  // 3. Availability compatibility (15 pts)
  const availA = currentUser.availability || [];
  const availB = candidate.availability || [];
  let availabilityCompatibility = 5; // Neutral baseline when either user hasn't configured slots yet
  let overlappingSlotsCount = 0;

  if (availA.length > 0 && availB.length > 0) {
    const hoursA = toUtcWeeklyHours(availA, currentUser.timezone);
    const hoursB = toUtcWeeklyHours(availB, candidate.timezone);
    for (const hA of hoursA) {
      if (hoursB.some((hB) => circularHourDiff(hA, hB) <= 3)) {
        overlappingSlotsCount += 1;
      }
    }
    if (overlappingSlotsCount >= 2) {
      availabilityCompatibility = weights.availabilityCompatibility;
    } else if (overlappingSlotsCount === 1) {
      availabilityCompatibility = 10;
    } else {
      availabilityCompatibility = 2;
    }
  }

  // 4. Learning format compatibility (10 pts)
  const primaryPartnerFormat = partnerTeachesMe[0]?.teachingFormat || candidate.preferredMode;
  const primaryMyFormat = iTeachPartner[0]?.teachingFormat || currentUser.preferredMode;
  const formatScore1 = scoreModeCompatibility(currentUser.preferredMode, primaryPartnerFormat);
  const formatScore2 = scoreModeCompatibility(candidate.preferredMode, primaryMyFormat);
  const learningFormatCompatibility = Math.min(
    weights.learningFormatCompatibility,
    Math.round((formatScore1 + formatScore2) / 2)
  );

  // 5. Language compatibility (10 pts)
  const langsA = new Set((currentUser.languages || []).map((l) => l.trim().toLowerCase()).filter(Boolean));
  const sharedLanguages = (candidate.languages || []).filter((l) =>
    langsA.has(l.trim().toLowerCase())
  );
  const languageCompatibility = sharedLanguages.length > 0 ? weights.languageCompatibility : 0;

  // 6. Reputation / reliability (5 pts)
  const reviewCount = candidate.reputation?.reviewCount || 0;
  const avgRating = candidate.reputation?.averageRating || 0;
  const reputationReliability =
    reviewCount > 0 ? Math.max(1, Math.min(weights.reputationReliability, Math.round(avgRating))) : 3;

  const score =
    reciprocalCompatibility +
    proficiencySuitability +
    availabilityCompatibility +
    learningFormatCompatibility +
    languageCompatibility +
    reputationReliability;

  const matchReasons = [
    `Can teach you ${partnerTeachesMe.map((s) => s.skillName).join(', ')}`,
    `Wants to learn ${iTeachPartner.map((s) => s.skillName).join(', ')} from you`,
  ];

  if (sharedLanguages.length > 0) {
    matchReasons.push(`Shared language: ${sharedLanguages.join(', ')}`);
  }
  if (overlappingSlotsCount > 0) {
    matchReasons.push(`${overlappingSlotsCount} overlapping availability window${overlappingSlotsCount > 1 ? 's' : ''}`);
  }
  if (learningFormatCompatibility >= 8) {
    matchReasons.push(`Compatible learning format (${candidate.preferredMode})`);
  }

  return {
    isReciprocal: true,
    score,
    breakdown: {
      reciprocalCompatibility,
      proficiencySuitability,
      availabilityCompatibility,
      learningFormatCompatibility,
      languageCompatibility,
      reputationReliability,
    },
    partnerTeachesMe,
    iTeachPartner,
    sharedLanguages,
    overlappingSlotsCount,
    matchReasons,
  };
}

export async function findMatchesForUser(currentUser, filters = {}) {
  const {
    search = '',
    category = '',
    mode = '',
    language = '',
    minScore = 0,
    page = 1,
    limit = 12,
  } = filters;

  const myWantedSlugs = (currentUser.skillsWanted || []).map((s) => s.canonicalSlug);
  const myOfferedSlugs = (currentUser.skillsOffered || []).map((s) => s.canonicalSlug);

  if (myWantedSlugs.length === 0 || myOfferedSlugs.length === 0) {
    return {
      matches: [],
      pagination: { page: Number(page), limit: Number(limit), total: 0, totalPages: 0 },
      needsSkillsSetup: true,
    };
  }

  const query = {
    _id: { $ne: currentUser._id },
    accountStatus: 'active',
    discoverable: true,
    'skillsOffered.canonicalSlug': { $in: myWantedSlugs },
    'skillsWanted.canonicalSlug': { $in: myOfferedSlugs },
  };

  if (mode) {
    query.preferredMode = mode === 'Hybrid' ? { $in: ['Online', 'In-Person', 'Hybrid'] } : { $in: [mode, 'Hybrid'] };
  }

  const candidates = await User.find(query).select('-email');

  let evaluated = candidates
    .map((candidate) => {
      const compatibility = evaluatePartnerCompatibility(currentUser, candidate);
      return {
        partner: sanitizePublicUser(candidate),
        compatibility,
      };
    })
    .filter((entry) => entry.compatibility.isReciprocal);

  // Apply post-evaluation filters cleanly
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    evaluated = evaluated.filter(({ partner, compatibility }) => {
      const nameMatch = partner.fullName.toLowerCase().includes(q);
      const bioMatch = (partner.bio || '').toLowerCase().includes(q);
      const skillMatch =
        compatibility.partnerTeachesMe.some((s) => s.skillName.toLowerCase().includes(q)) ||
        compatibility.iTeachPartner.some((s) => s.skillName.toLowerCase().includes(q));
      return nameMatch || bioMatch || skillMatch;
    });
  }

  if (category) {
    evaluated = evaluated.filter(({ compatibility }) =>
      compatibility.partnerTeachesMe.some((s) => s.category === category) ||
      compatibility.iTeachPartner.some((s) => s.category === category)
    );
  }

  if (language.trim()) {
    const langLower = language.trim().toLowerCase();
    evaluated = evaluated.filter(({ partner }) =>
      (partner.languages || []).some((l) => l.toLowerCase() === langLower)
    );
  }

  const numericMinScore = Number(minScore) || 0;
  if (numericMinScore > 0) {
    evaluated = evaluated.filter((entry) => entry.compatibility.score >= numericMinScore);
  }

  evaluated.sort((a, b) => {
    if (b.compatibility.score !== a.compatibility.score) {
      return b.compatibility.score - a.compatibility.score;
    }
    return (b.partner.reputation?.averageRating || 0) - (a.partner.reputation?.averageRating || 0);
  });

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const total = evaluated.length;
  const totalPages = Math.ceil(total / safeLimit);
  const startIndex = (safePage - 1) * safeLimit;
  const paginated = evaluated.slice(startIndex, startIndex + safeLimit);

  return {
    matches: paginated,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    },
    needsSkillsSetup: false,
  };
}

export async function getMatchWithPartner(currentUser, partnerId) {
  if (String(currentUser._id) === String(partnerId)) {
    throw new AppError('You cannot match with yourself.', 400, 'SELF_MATCH_NOT_ALLOWED');
  }

  const candidate = await User.findById(partnerId).select('-email');
  if (!candidate || candidate.accountStatus !== 'active') {
    throw new AppError('Learning partner not found.', 404, 'USER_NOT_FOUND');
  }

  if (!candidate.discoverable) {
    throw new AppError('This user has disabled discovery.', 403, 'USER_NOT_DISCOVERABLE');
  }

  return {
    partner: sanitizePublicUser(candidate),
    compatibility: evaluatePartnerCompatibility(currentUser, candidate),
  };
}

export function sanitizePublicUser(userDoc) {
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.passwordHash;
  delete obj.email;
  delete obj.__v;
  return obj;
}
