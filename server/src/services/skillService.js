import User from '../models/User.js';
import Skill from '../models/Skill.js';
import { AppError } from '../utils/AppError.js';
import { resolveCanonicalSkill } from '../utils/skillNormalizer.js';

export async function listCatalogueSkills({ search = '', category = '' } = {}) {
  const query = {};
  if (category) {
    query.category = category;
  }
  if (search.trim()) {
    const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i');
    query.$or = [{ name: regex }, { aliases: regex }];
  }

  return Skill.find(query).sort({ isSeeded: -1, name: 1 }).limit(100);
}

export async function addOfferedSkill(userId, payload) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const canonical = await resolveCanonicalSkill(payload.skillName, payload.category);
  const duplicate = user.skillsOffered.some((s) => s.canonicalSlug === canonical.slug);
  if (duplicate) {
    throw new AppError(`"${canonical.name}" is already in your offered skills.`, 409, 'DUPLICATE_SKILL');
  }

  user.skillsOffered.push({
    skill: canonical._id,
    skillName: canonical.name,
    canonicalSlug: canonical.slug,
    category: payload.category || canonical.category,
    proficiencyLevel: payload.proficiencyLevel,
    description: payload.description || '',
    preferredFormat: payload.preferredFormat || user.preferredMode || 'Online',
  });

  await user.save();
  return user;
}

export async function addWantedSkill(userId, payload) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const canonical = await resolveCanonicalSkill(payload.skillName, payload.category);
  const duplicate = user.skillsWanted.some((s) => s.canonicalSlug === canonical.slug);
  if (duplicate) {
    throw new AppError(`"${canonical.name}" is already in your wanted skills.`, 409, 'DUPLICATE_SKILL');
  }

  user.skillsWanted.push({
    skill: canonical._id,
    skillName: canonical.name,
    canonicalSlug: canonical.slug,
    category: payload.category || canonical.category,
    currentLevel: payload.currentLevel,
    learningGoal: payload.learningGoal || '',
  });

  await user.save();
  return user;
}

export async function updateUserSkill(userId, skillEntryId, payload) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const offered = user.skillsOffered.id(skillEntryId);
  const wanted = user.skillsWanted.id(skillEntryId);
  const target = offered || wanted;

  if (!target) {
    throw new AppError('Skill entry not found on your profile.', 404, 'SKILL_NOT_FOUND');
  }

  if (payload.skillName) {
    const categoryToUse = payload.category || target.category;
    const canonical = await resolveCanonicalSkill(payload.skillName, categoryToUse);
    const list = offered ? user.skillsOffered : user.skillsWanted;
    const conflict = list.some(
      (s) => String(s._id) !== String(skillEntryId) && s.canonicalSlug === canonical.slug
    );
    if (conflict) {
      throw new AppError(`"${canonical.name}" already exists in this skill list.`, 409, 'DUPLICATE_SKILL');
    }
    target.skill = canonical._id;
    target.skillName = canonical.name;
    target.canonicalSlug = canonical.slug;
  }

  if (payload.category) target.category = payload.category;

  if (offered) {
    if (payload.proficiencyLevel) offered.proficiencyLevel = payload.proficiencyLevel;
    if (payload.description !== undefined) offered.description = payload.description;
    if (payload.preferredFormat) offered.preferredFormat = payload.preferredFormat;
  } else {
    if (payload.currentLevel) wanted.currentLevel = payload.currentLevel;
    if (payload.learningGoal !== undefined) wanted.learningGoal = payload.learningGoal;
  }

  await user.save();
  return user;
}

export async function deleteUserSkill(userId, skillEntryId) {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const offered = user.skillsOffered.id(skillEntryId);
  const wanted = user.skillsWanted.id(skillEntryId);

  if (!offered && !wanted) {
    throw new AppError('Skill entry not found on your profile.', 404, 'SKILL_NOT_FOUND');
  }

  if (offered) {
    offered.deleteOne();
  } else {
    wanted.deleteOne();
  }

  await user.save();
  return user;
}
