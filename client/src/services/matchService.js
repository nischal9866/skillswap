import api from './api';

export async function getMatches(params = {}) {
  const { data } = await api.get('/matches', { params });
  return data.data;
}

export async function getMatchWithPartner(userId) {
  const { data } = await api.get(`/matches/${userId}`);
  return data.data;
}
