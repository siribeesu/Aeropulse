import { describe, it, expect } from 'vitest';
import {
  getAqiBreakpoint,
  getAqiTheme,
  getPollutantDangerLevel,
  US_EPA_AQI_BREAKPOINTS
} from '../constants/aqi';

describe('AQI Constants and Domain Helpers', () => {
  it('correctly categorizes EPA AQI boundary ranges', () => {
    expect(getAqiBreakpoint(0).category).toBe('Good');
    expect(getAqiBreakpoint(50).category).toBe('Good');
    expect(getAqiBreakpoint(51).category).toBe('Moderate');
    expect(getAqiBreakpoint(100).category).toBe('Moderate');
    expect(getAqiBreakpoint(101).category).toBe('Unhealthy for Sensitive Groups');
    expect(getAqiBreakpoint(150).category).toBe('Unhealthy for Sensitive Groups');
    expect(getAqiBreakpoint(151).category).toBe('Unhealthy');
    expect(getAqiBreakpoint(200).category).toBe('Unhealthy');
    expect(getAqiBreakpoint(201).category).toBe('Very Unhealthy');
    expect(getAqiBreakpoint(300).category).toBe('Very Unhealthy');
    expect(getAqiBreakpoint(301).category).toBe('Hazardous');
    expect(getAqiBreakpoint(500).category).toBe('Hazardous');
  });

  it('provides complete theme styling and icons for each category', () => {
    const goodTheme = getAqiTheme(35);
    expect(goodTheme.badge).toContain('bg-emerald-500');
    expect(goodTheme.color).toBe('#10b981');
    expect(goodTheme.category).toBe('Good');
    expect(goodTheme.icon).toBeDefined();

    const hazardousTheme = getAqiTheme(450);
    expect(hazardousTheme.badge).toContain('bg-rose-950');
    expect(hazardousTheme.category).toBe('Hazardous');
  });

  it('evaluates WHO pollutant safety guidelines and warning thresholds accurately', () => {
    // PM2.5 WHO benchmark: 15 µg/m³, warning > 35, danger > 75
    expect(getPollutantDangerLevel('pm2_5', 12)).toBe('good');
    expect(getPollutantDangerLevel('pm2_5', 45)).toBe('warning');
    expect(getPollutantDangerLevel('pm2_5', 120)).toBe('danger');

    // NO2 WHO benchmark: 25 µg/m³, warning > 40, danger > 80
    expect(getPollutantDangerLevel('no2', 20)).toBe('good');
    expect(getPollutantDangerLevel('no2', 55)).toBe('warning');
    expect(getPollutantDangerLevel('no2', 95)).toBe('danger');
  });

  it('guarantees US EPA breakpoints have contiguous mathematical coverage', () => {
    expect(US_EPA_AQI_BREAKPOINTS.length).toBe(6);
    expect(US_EPA_AQI_BREAKPOINTS[0].min).toBe(0);
    for (let i = 1; i < US_EPA_AQI_BREAKPOINTS.length; i++) {
      expect(US_EPA_AQI_BREAKPOINTS[i].min).toBe(US_EPA_AQI_BREAKPOINTS[i - 1].max + 1);
    }
  });
});
