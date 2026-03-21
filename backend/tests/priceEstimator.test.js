const { estimatePrice, getBasePrice } = require('../utils/priceEstimator');

describe('estimatePrice — linear degradation model', () => {
  test('score 0 returns full base price', () => {
    const result = estimatePrice('Apple', 'iPhone 15', 0);
    expect(result.estimatedPrice).toBe(result.basePrice);
  });

  test('score 100 returns 0 estimated price', () => {
    const result = estimatePrice('Apple', 'iPhone 15', 100);
    expect(result.estimatedPrice).toBe(0);
    expect(result.lower).toBe(0);
  });

  test('score 50 returns approximately half of base price', () => {
    const result = estimatePrice('Apple', 'iPhone 15', 50);
    expect(result.estimatedPrice).toBeCloseTo(result.basePrice * 0.5, 0);
  });

  test('lower bound is 20% below estimated price', () => {
    const result = estimatePrice('Samsung', 'Galaxy S24', 40);
    const expectedLower = Math.max(0, Math.round(result.estimatedPrice * 0.8));
    expect(result.lower).toBe(expectedLower);
  });

  test('upper bound is 20% above estimated price', () => {
    const result = estimatePrice('Samsung', 'Galaxy S24', 40);
    const expectedUpper = Math.round(result.estimatedPrice * 1.2);
    expect(result.upper).toBe(expectedUpper);
  });

  test('unknown device falls back to default base price', () => {
    const result = estimatePrice('Unknown', 'Phantom X9', 30);
    expect(result.basePrice).toBe(300); // default fallback
  });

  test('returns all required fields', () => {
    const result = estimatePrice('Xiaomi', 'Redmi Note 13', 55);
    expect(result).toHaveProperty('basePrice');
    expect(result).toHaveProperty('estimatedPrice');
    expect(result).toHaveProperty('lower');
    expect(result).toHaveProperty('upper');
  });

  test('lower is always >= 0', () => {
    // Very high score on a cheap default-priced device
    const result = estimatePrice('Generic', 'Budget Phone', 99);
    expect(result.lower).toBeGreaterThanOrEqual(0);
  });
});

describe('getBasePrice', () => {
  test('looks up known Apple device', () => {
    const price = getBasePrice('Apple', 'iPhone 15 Pro Max');
    expect(price).toBe(1199);
  });

  test('is case-insensitive', () => {
    const price = getBasePrice('APPLE', 'IPHONE 15 PRO MAX');
    expect(price).toBe(1199);
  });

  test('returns default for unknown device', () => {
    const price = getBasePrice('NoName', 'Budget 1');
    expect(price).toBe(300);
  });
});
