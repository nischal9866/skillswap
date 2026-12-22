import api from './api';

export async function getMyProfile() {
  const { data } = await api.get('/users/me');
  return data.data.user;
}

export async function updateMyProfile(payload) {
  const { data } = await api.patch('/users/me', payload);
  return data.data.user;
}

export async function getPublicProfile(userId) {
  const { data } = await api.get(`/users/${userId}`);
  return data.data.user;
}
