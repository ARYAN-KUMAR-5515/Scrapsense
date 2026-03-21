/**
 * imeiService.js
 * IMEI validation using the Luhn (Mod 10) algorithm.
 * No external API calls — pure checksum verification.
 */

/**
 * Validates a 15-digit IMEI using the Luhn algorithm.
 * @param {string} imei - Raw IMEI input (digits only)
 * @returns {{ valid: boolean, reason?: string }}
 */
const validateIMEI = (imei) => {
  if (!imei || typeof imei !== 'string') {
    return { valid: false, reason: 'IMEI must be a string.' };
  }

  const cleaned = imei.replace(/\D/g, ''); // Strip any non-digit characters

  if (cleaned.length !== 15) {
    return { valid: false, reason: `IMEI must be exactly 15 digits. Got ${cleaned.length}.` };
  }

  // Luhn checksum
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = parseInt(cleaned[i], 10);
    if (i % 2 === 1) {
      // Double every second digit (0-indexed, so positions 1,3,5...)
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  if (sum % 10 !== 0) {
    return { valid: false, reason: 'Invalid IMEI checksum (Luhn validation failed).' };
  }

  return { valid: true };
};

module.exports = { validateIMEI };
