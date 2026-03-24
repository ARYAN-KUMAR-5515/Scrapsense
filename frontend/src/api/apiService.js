import axios from 'axios';
import { supabase } from './supabaseClient';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 60_000,
});

// Attach JWT token to every request (from localStorage for JWT auth, Supabase for Google auth)
api.interceptors.request.use(async (config) => {
  // Check for JWT token from email/password auth
  const jwtToken = localStorage.getItem('token');
  if (jwtToken) {
    config.headers.Authorization = `Bearer ${jwtToken}`;
    return config;
  }
  
  // Fall back to Supabase session for Google OAuth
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
export const registerJWT = (data) => api.post('/auth/jwt/register', data);
export const loginJWT = (data) => api.post('/auth/jwt/login', data);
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

// ── Device Catalog ────────────────────────────────────────────────────────────
export const getBrands = () =>
  api.get('/devices/brands');

export const getModels = (brand) =>
  api.get(`/devices/models/${brand}`);

export default api;
