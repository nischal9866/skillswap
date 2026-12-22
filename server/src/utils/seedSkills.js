import Skill from '../models/Skill.js';
import { CANONICAL_SKILLS_SEED } from '../constants/skillsSeed.js';

export async function seedCanonicalSkills() {
  const ops = CANONICAL_SKILLS_SEED.map((skill) => ({
    updateOne: {
      filter: { slug: skill.slug },
      update: {
        $setOnInsert: {
          name: skill.name,
          slug: skill.slug,
          category: skill.category,
          aliases: skill.aliases,
          isSeeded: true,
        },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await Skill.bulkWrite(ops, { ordered: false });
  }
}
