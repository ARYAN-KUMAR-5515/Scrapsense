/**
 * Tests for the collector matching logic.
 * We test the filtering predicate in isolation (pure function)
 * without a real MongoDB connection.
 */

// Pure matching predicate extracted for testing
const isCollectorMatch = (collector, city, damageScore) => {
  return (
    collector.city === city.toLowerCase().trim() &&
    collector.minDamageScore <= damageScore &&
    collector.maxDamageScore >= damageScore &&
    collector.isActive === true
  );
};

const makeCollector = (overrides = {}) => ({
  city: 'delhi',
  minDamageScore: 20,
  maxDamageScore: 70,
  isActive: true,
  ...overrides,
});

describe('Collector Matching — range-based predicate', () => {
  test('matches when score is within range and city matches', () => {
    const c = makeCollector({ minDamageScore: 20, maxDamageScore: 70 });
    expect(isCollectorMatch(c, 'delhi', 45)).toBe(true);
  });

  test('matches at exact lower boundary', () => {
    const c = makeCollector({ minDamageScore: 30, maxDamageScore: 60 });
    expect(isCollectorMatch(c, 'delhi', 30)).toBe(true);
  });

  test('matches at exact upper boundary', () => {
    const c = makeCollector({ minDamageScore: 30, maxDamageScore: 60 });
    expect(isCollectorMatch(c, 'delhi', 60)).toBe(true);
  });

  test('rejects score below minimum', () => {
    const c = makeCollector({ minDamageScore: 30, maxDamageScore: 60 });
    expect(isCollectorMatch(c, 'delhi', 29)).toBe(false);
  });

  test('rejects score above maximum', () => {
    const c = makeCollector({ minDamageScore: 30, maxDamageScore: 60 });
    expect(isCollectorMatch(c, 'delhi', 61)).toBe(false);
  });

  test('rejects city mismatch even if score matches', () => {
    const c = makeCollector({ city: 'mumbai' });
    expect(isCollectorMatch(c, 'delhi', 45)).toBe(false);
  });

  test('city comparison is case-insensitive (normalised)', () => {
    const c = makeCollector({ city: 'mumbai' });
    expect(isCollectorMatch(c, 'MUMBAI', 45)).toBe(true);
  });

  test('rejects inactive collector', () => {
    const c = makeCollector({ isActive: false });
    expect(isCollectorMatch(c, 'delhi', 45)).toBe(false);
  });

  test('rejects when both city and score mismatch', () => {
    const c = makeCollector({ city: 'bangalore', minDamageScore: 50, maxDamageScore: 80 });
    expect(isCollectorMatch(c, 'chennai', 30)).toBe(false);
  });

  test('score 0 matches collector accepting [0, 20]', () => {
    const c = makeCollector({ minDamageScore: 0, maxDamageScore: 20 });
    expect(isCollectorMatch(c, 'delhi', 0)).toBe(true);
  });

  test('score 100 matches collector accepting [80, 100]', () => {
    const c = makeCollector({ minDamageScore: 80, maxDamageScore: 100 });
    expect(isCollectorMatch(c, 'delhi', 100)).toBe(true);
  });
});
