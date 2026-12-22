import { describe, expect, it } from 'vitest';
import { evaluatePartnerCompatibility, findReciprocalSkillMatches } from '../src/services/matchingService.js';

function makeUser(overrides = {}) {
  return {
    _id: 'user-a',
    fullName: 'Alice Mentor',
    bio: 'Software developer and design enthusiast',
    languages: ['English', 'Spanish'],
    preferredMode: 'Online',
    timezone: 'UTC',
    availability: [
      { day: 'Mon', slot: 'Evening' },
      { day: 'Wed', slot: 'Evening' },
    ],
    skillsOffered: [
      {
        skillName: 'Python Programming',
        canonicalSlug: 'python-programming',
        category: 'Programming and Technology',
        proficiencyLevel: 'Expert',
        preferredFormat: 'Online',
      },
    ],
    skillsWanted: [
      {
        skillName: 'Graphic Design',
        canonicalSlug: 'graphic-design',
        category: 'Design and Creativity',
        currentLevel: 'Beginner',
      },
    ],
    reputation: { averageRating: 4.8, reviewCount: 5 },
    ...overrides,
  };
}

describe('Matching Engine Unit Tests', () => {
  it('identifies a true reciprocal match in both directions with explainable breakdown', () => {
    const userA = makeUser();
    const userB = makeUser({
      _id: 'user-b',
      fullName: 'Bob Designer',
      languages: ['English'],
      preferredMode: 'Online',
      availability: [
        { day: 'Mon', slot: 'Evening' },
        { day: 'Wed', slot: 'Evening' },
      ],
      skillsOffered: [
        {
          skillName: 'Graphic Design',
          canonicalSlug: 'graphic-design',
          category: 'Design and Creativity',
          proficiencyLevel: 'Advanced',
          preferredFormat: 'Online',
        },
      ],
      skillsWanted: [
        {
          skillName: 'Python Programming',
          canonicalSlug: 'python-programming',
          category: 'Programming and Technology',
          currentLevel: 'Beginner',
        },
      ],
      reputation: { averageRating: 5, reviewCount: 4 },
    });

    const result = evaluatePartnerCompatibility(userA, userB);

    expect(result.isReciprocal).toBe(true);
    expect(result.partnerTeachesMe).toHaveLength(1);
    expect(result.partnerTeachesMe[0].canonicalSlug).toBe('graphic-design');
    expect(result.iTeachPartner).toHaveLength(1);
    expect(result.iTeachPartner[0].canonicalSlug).toBe('python-programming');
    expect(result.breakdown.reciprocalCompatibility).toBe(40);
    expect(result.breakdown.proficiencySuitability).toBe(20);
    expect(result.breakdown.availabilityCompatibility).toBe(15);
    expect(result.breakdown.learningFormatCompatibility).toBe(10);
    expect(result.breakdown.languageCompatibility).toBe(10);
    expect(result.breakdown.reputationReliability).toBe(5);
    expect(result.score).toBe(100);
    expect(result.matchReasons.length).toBeGreaterThanOrEqual(4);
  });

  it('rejects one-way (non-reciprocal) matches cleanly', () => {
    const userA = makeUser();
    const userC = makeUser({
      _id: 'user-c',
      skillsOffered: [
        {
          skillName: 'Graphic Design',
          canonicalSlug: 'graphic-design',
          category: 'Design and Creativity',
          proficiencyLevel: 'Advanced',
          preferredFormat: 'Online',
        },
      ],
      skillsWanted: [
        {
          skillName: 'Acoustic Guitar',
          canonicalSlug: 'acoustic-guitar',
          category: 'Music and Arts',
          currentLevel: 'Beginner',
        },
      ],
    });

    const pairCheck = findReciprocalSkillMatches(userA, userC);
    const evaluated = evaluatePartnerCompatibility(userA, userC);

    expect(pairCheck.partnerTeachesMe).toHaveLength(1);
    expect(pairCheck.iTeachPartner).toHaveLength(0);
    expect(pairCheck.isReciprocal).toBe(false);
    expect(evaluated.isReciprocal).toBe(false);
    expect(evaluated.score).toBe(0);
  });

  it('penalizes mismatched languages, formats, and non-overlapping availability', () => {
    const userA = makeUser({
      languages: ['English'],
      preferredMode: 'Online',
      availability: [{ day: 'Mon', slot: 'Morning' }],
      skillsOffered: [
        {
          skillName: 'Python Programming',
          canonicalSlug: 'python-programming',
          category: 'Programming and Technology',
          proficiencyLevel: 'Beginner',
          preferredFormat: 'Online',
        },
      ],
      skillsWanted: [
        {
          skillName: 'Graphic Design',
          canonicalSlug: 'graphic-design',
          category: 'Design and Creativity',
          currentLevel: 'Expert',
        },
      ],
    });
    const userD = makeUser({
      _id: 'user-d',
      languages: ['Japanese'],
      preferredMode: 'In-Person',
      availability: [{ day: 'Sat', slot: 'Evening' }],
      skillsOffered: [
        {
          skillName: 'Graphic Design',
          canonicalSlug: 'graphic-design',
          category: 'Design and Creativity',
          proficiencyLevel: 'Beginner',
          preferredFormat: 'In-Person',
        },
      ],
      skillsWanted: [
        {
          skillName: 'Python Programming',
          canonicalSlug: 'python-programming',
          category: 'Programming and Technology',
          currentLevel: 'Expert',
        },
      ],
      reputation: { averageRating: 0, reviewCount: 0 },
    });

    const result = evaluatePartnerCompatibility(userA, userD);

    expect(result.isReciprocal).toBe(true);
    expect(result.breakdown.languageCompatibility).toBe(0);
    expect(result.breakdown.learningFormatCompatibility).toBe(2);
    expect(result.breakdown.availabilityCompatibility).toBe(2);
    expect(result.breakdown.proficiencySuitability).toBe(6);
    expect(result.score).toBeLessThan(60);
  });
});
