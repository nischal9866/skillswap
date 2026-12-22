import Skill from '../models/Skill.js';

export function slugifySkillName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function resolveCanonicalSkill(skillName, category) {
  const trimmedName = String(skillName || '').trim();
  const normalizedLower = trimmedName.toLowerCase();
  const slug = slugifySkillName(trimmedName);

  // Match canonical skill by slug, exact alias, or case-insensitive name
  let canonical = await Skill.findOne({
    $or: [{ slug }, { aliases: normalizedLower }, { name: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') }],
  });

  if (!canonical) {
    canonical = await Skill.create({
      name: trimmedName,
      slug,
      category,
      aliases: [normalizedLower],
      isSeeded: false,
    });
  }

  return canonical;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
