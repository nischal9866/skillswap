import api from './api';

export async function createExchangeRequest(payload) {
  const { data } = await api.post('/exchange-requests', payload);
  return data.data.exchangeRequest;
}

export async function listExchangeRequests(params = {}) {
  const { data } = await api.get('/exchange-requests', { params });
  return data.data.exchangeRequests;
}

export async function updateExchangeRequestStatus(requestId, status) {
  const { data } = await api.patch(`/exchange-requests/${requestId}`, { status });
  return data.data.exchangeRequest;
}
