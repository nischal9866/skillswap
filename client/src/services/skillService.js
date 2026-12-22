import api from './api';

export async function listCatalogueSkills(params = {}) {
  const { data } = await api.get('/skills', { params });
  return data.data.skills;
}

export async function listPublicSkillHighlights(params = {}) {
  const { data } = await api.get('/skills/highlights', { params });
  return data.data.profiles;
}

export async function addOfferedSkill(payload) {
  const { data } = await api.post('/users/me/skills/offered', payload);
  return data.data.user;
}

export async function addWantedSkill(payload) {
  const { data } = await api.post('/users/me/skills/wanted', payload);
  return data.data.user;
}

export async function updateUserSkill(skillId, payload) {
  const { data } = await api.patch(`/users/me/skills/${skillId}`, payload);
  return data.data.user;
}

export async function deleteUserSkill(skillId) {
  const { data } = await api.delete(`/users/me/skills/${skillId}`);
  return data.data.user;
}
