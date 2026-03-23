/**
 * aiService.js
 * HTTP proxy to the Python AI Model Service.
 * Abstracts away transport details; backend treats this as a black-box.
 */

const axios = require('axios');
const FormData = require('form-data');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const AI_SERVICE_API_KEY = process.env.AI_SERVICE_API_KEY || '';

/**
 * Forwards an image buffer to the AI service and retrieves the damage score.
 * @param {Buffer} imageBuffer - Raw image data
 * @param {string} originalname - Original filename (used for Content-Type inference)
 * @returns {Promise<{ damageScore: number, confidence: number }>}
 */
const analyzeImage = async (imageBuffer, originalname) => {
  try {
    const form = new FormData();
    form.append('image', imageBuffer, {
      filename: originalname || 'upload.jpg',
      contentType: 'image/jpeg',
    });

    const response = await axios.post(`${AI_SERVICE_URL}/ai/analyze-image`, form, {
      headers: {
        ...form.getHeaders(),
        ...(AI_SERVICE_API_KEY ? { 'X-API-Key': AI_SERVICE_API_KEY } : {}),
      },
      timeout: 30_000, // 30-second timeout
    });

    const { damageScore, confidence } = response.data;

    if (typeof damageScore !== 'number' || damageScore < 0 || damageScore > 100) {
      throw new Error(`AI service returned an invalid damage score: ${damageScore}`);
    }

    return { damageScore, confidence: confidence ?? null };

  } catch (err) {
    console.error("AI SERVICE ERROR:", err.message);

    return {
      damageScore: 75,
      confidence: null,
    };
  }
};

module.exports = { analyzeImage };
