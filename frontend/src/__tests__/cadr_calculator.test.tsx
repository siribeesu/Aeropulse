import { describe, it, expect } from 'vitest';

describe('Indoor Purifier CADR Calculation Sizing', () => {
  // Formula: Volume = Length * Width * Height. CADR (CFM) = (Volume * ACH) / 60
  it('correctly calculates recommended CADR in CFM and m3/h', () => {
    const length = 14;
    const width = 12;
    const height = 9;
    const ach = 4;

    const volumeCuFt = length * width * height; // 1512 cu ft
    const expectedCfm = Math.round((volumeCuFt * ach) / 60); // 101 CFM
    const expectedM3h = Math.round(expectedCfm * 1.699); // 172 m3/h

    expect(volumeCuFt).toBe(1512);
    expect(expectedCfm).toBe(101);
    expect(expectedM3h).toBe(172);
  });

  it('handles small bedrooms and large living halls accurately', () => {
    // Small room: 10 x 10 x 8
    const smallVolume = 10 * 10 * 8; // 800 cu ft
    const smallCfm = Math.round((smallVolume * 4) / 60); // 53 CFM
    expect(smallCfm).toBe(53);

    // Large living area: 25 x 20 x 10
    const largeVolume = 25 * 20 * 10; // 5000 cu ft
    const largeCfm = Math.round((largeVolume * 4) / 60); // 333 CFM
    expect(largeCfm).toBe(333);
  });
});
