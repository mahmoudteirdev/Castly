import { describe, expect, it } from 'vitest';
import { getThemePalette, isWebGLAvailable, latLonToVector3 } from '../threeUtils';

describe('threeUtils', () => {
  it('returns false for isWebGLAvailable in jsdom test environment', () => {
    expect(isWebGLAvailable()).toBe(false);
  });

  it('converts lat/lon coordinates onto a sphere of the requested radius', () => {
    const r = 2;
    const northPole = latLonToVector3(90, 0, r);
    expect(northPole.y).toBeCloseTo(r, 4);
    expect(northPole.x).toBeCloseTo(0, 4);
    expect(northPole.z).toBeCloseTo(0, 4);

    const equator = latLonToVector3(0, 0, r);
    expect(equator.length()).toBeCloseTo(r, 4);
    expect(equator.y).toBeCloseTo(0, 4);

    const riyadh = latLonToVector3(24.7136, 46.6753, r);
    expect(riyadh.length()).toBeCloseTo(r, 4);
  });

  it('returns fallback theme palette tokens', () => {
    const palette = getThemePalette();
    expect(palette.accent).toBeTruthy();
    expect(palette.bg).toBeTruthy();
    expect(palette.text).toBeTruthy();
  });
});
