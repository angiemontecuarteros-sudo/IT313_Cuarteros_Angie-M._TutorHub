import { distanceM } from '@/utils/distance';

describe('distanceM', () => {
  test('returns zero for identical coordinates', () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4542,
      124.6319
    );

    expect(distance).toBe(0);
  });

  test('calculates a distance of approximately 111 meters', () => {
    const distance = distanceM(
      0,
      0,
      0.001,
      0
    );

    expect(distance).toBeGreaterThan(110);
    expect(distance).toBeLessThan(112);
  });

  test('detects a location within 200 meters', () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4552,
      124.6319
    );

    expect(distance).toBeLessThanOrEqual(200);
  });

  test('detects a location beyond 200 meters', () => {
    const distance = distanceM(
      8.4542,
      124.6319,
      8.4572,
      124.6319
    );

    expect(distance).toBeGreaterThan(200);
  });

  test('returns the same distance in both directions', () => {
    const forward = distanceM(
      8.4542,
      124.6319,
      8.4549,
      124.6325
    );

    const backward = distanceM(
      8.4549,
      124.6325,
      8.4542,
      124.6319
    );

    expect(forward).toBeCloseTo(backward, 5);
  });
});