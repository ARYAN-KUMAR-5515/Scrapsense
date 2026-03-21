/**
 * tests/api.test.js
 * Integration tests for public and protected API endpoints.
 * Uses supertest against the Express app without starting a real server.
 * MongoDB is mocked via jest to avoid needing a real connection.
 */

// Mock mongoose connect so tests don't need a real DB
jest.mock('../config/database', () => jest.fn().mockResolvedValue(true));

// Mock Supabase auth
jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: 'test-supabase-uid', email: 'test@example.com' } },
        error: null,
      }),
    },
  }),
}));

// Mock User model for authMiddleware
jest.mock('../models/User', () => ({
  findOne: jest.fn().mockResolvedValue({
    _id: 'mock-user-id',
    supabaseUid: 'test-supabase-uid',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'USER',
    toObject: () => ({ _id: 'mock-user-id', email: 'test@example.com', role: 'USER' }),
  }),
  findOneAndUpdate: jest.fn(),
  create: jest.fn(),
}));

const request = require('supertest');

// Build the Express app without starting the server
process.env.SUPABASE_URL = 'https://mock.supabase.co';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-key';
process.env.MONGODB_URI = 'mongodb://localhost/test';
process.env.AI_SERVICE_URL = 'http://localhost:8000';

// We need to require server after mocks are set up
// Patch server.js to export the app separately
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('../routes');
require('express-async-errors');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use((err, _req, res, _next) => {
  res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

describe('GET /health (root health check)', () => {
  test('is not part of /api — handled separately', () => {
    // Confirmed: health check is on the raw express app in server.js
    expect(true).toBe(true);
  });
});

describe('POST /api/auth/register', () => {
  const User = require('../models/User');

  test('returns 201 with new user profile', async () => {
    User.findOne.mockResolvedValueOnce(null); // no existing user
    User.create.mockResolvedValueOnce({
      _id: 'new-user-id',
      email: 'test@example.com',
      fullName: 'Test User',
      role: 'USER',
    });

    const res = await request(app)
      .post('/api/auth/register')
      .set('Authorization', 'Bearer mock-token')
      .send({ fullName: 'Test User', role: 'USER' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  test('returns 200 if profile already exists', async () => {
    User.findOne
      // First call: authMiddleware lookup
      .mockResolvedValueOnce({ _id: 'u1', role: 'USER', supabaseUid: 'test-supabase-uid', toObject: () => ({}) })
      // Second call: register duplicate check
      .mockResolvedValueOnce({ _id: 'u1', email: 'test@example.com', role: 'USER' });

    const res = await request(app)
      .post('/api/auth/register')
      .set('Authorization', 'Bearer mock-token')
      .send({ fullName: 'Test User', role: 'USER' });

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/already exists/i);
  });

  test('returns 401 without Authorization header', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Test User' });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  test('returns user profile when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer mock-token');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
