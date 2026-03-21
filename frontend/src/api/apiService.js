import axios from 'axios';
import { supabase } from './supabaseClient';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60_000,
});

// Attach Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global error normalisation
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Something went wrong.';
    return Promise.reject(new Error(message));
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerProfile = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');
export const updateMe = (data) => api.patch('/auth/me', data);

// ── Collector ─────────────────────────────────────────────────────────────────
export const upsertCollectorProfile = (data) => api.post('/collectors/profile', data);
export const getCollectorProfile = () => api.get('/collectors/profile');
export const getCollectorMatchedRequests = () => api.get('/collectors/requests');

// ── Requests ──────────────────────────────────────────────────────────────────
export const analyzeDevice = (formData) =>
  api.post('/requests/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const createRequest = (formData) =>
  api.post('/requests', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getUserRequests = () => api.get('/requests');
export const getRequestById = (id) => api.get(`/requests/${id}`);

// ── Offers ────────────────────────────────────────────────────────────────────
export const submitOffer = (requestId, data) => api.post(`/requests/${requestId}/offers`, data);
export const acceptOffer = (requestId, offerId) =>
  api.post(`/requests/${requestId}/accept-offer`, { offerId });

// ── Pickup ────────────────────────────────────────────────────────────────────
export const schedulePickup = (requestId, data) =>
  api.post(`/requests/${requestId}/schedule-pickup`, data);

export default api;
