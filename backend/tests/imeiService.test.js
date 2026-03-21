const { validateIMEI } = require('../services/imeiService');

describe('validateIMEI — Luhn Algorithm', () => {
  // Known-valid IMEIs (verified via Luhn)
  const validIMEIs = [
    '490154203237518',
    '356938035643809',
    '352000067262950',
    '014499006391812',
  ];

  // Known-invalid IMEIs (bad checksum)
  const invalidIMEIs = [
    '490154203237519', // last digit changed
    '356938035643800',
    '000000000000000',
    '111111111111111',
  ];

  test.each(validIMEIs)('accepts valid IMEI: %s', (imei) => {
    const result = validateIMEI(imei);
    expect(result.valid).toBe(true);
  });

  test.each(invalidIMEIs)('rejects invalid checksum: %s', (imei) => {
    const result = validateIMEI(imei);
    expect(result.valid).toBe(false);
  });

  test('rejects IMEI shorter than 15 digits', () => {
    const result = validateIMEI('12345678901234');
    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/15 digits/);
  });

  test('rejects IMEI longer than 15 digits', () => {
    const result = validateIMEI('4901542032375180');
    expect(result.valid).toBe(false);
  });

  test('rejects non-string input', () => {
    expect(validateIMEI(null).valid).toBe(false);
    expect(validateIMEI(undefined).valid).toBe(false);
    expect(validateIMEI(490154203237518).valid).toBe(false);
  });

  test('strips non-digit characters before validating', () => {
    // Same valid IMEI with dashes — should still pass
    const result = validateIMEI('490154-203237-518');
    expect(result.valid).toBe(true);
  });
});
