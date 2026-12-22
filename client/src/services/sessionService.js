import api from './api';

export async function createSession(payload) {
  const { data } = await api.post('/sessions', payload);
  return data.data.session;
}

export async function listSessions(params = {}) {
  const { data } = await api.get('/sessions', { params });
  return data.data.sessions;
}

export async function updateSession(sessionId, payload) {
  const { data } = await api.patch(`/sessions/${sessionId}`, payload);
  return data.data.session;
}

export async function submitSessionReview(sessionId, payload) {
  const { data } = await api.post(`/sessions/${sessionId}/reviews`, payload);
  return data.data.review;
}

export async function getUserReviews(userId) {
  const { data } = await api.get(`/users/${userId}/reviews`);
  return data.data;
}
