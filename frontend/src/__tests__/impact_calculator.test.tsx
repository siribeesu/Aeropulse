import { describe, it, expect } from 'vitest';

describe('Transport Emissions & Fuel Savings Calculation Logic', () => {
  // DEFRA Factors: Petrol Car = 0.192 kg CO2/km, Metro = 0.028 kg CO2/km
  it('computes weekly avoided CO2 when shifting from car to metro', () => {
    const distanceKm = 15;
    const tripsPerWeek = 5;
    const deltaFactor = 0.192 - 0.028; // 0.164 kg CO2e / km

    const weeklyAvoidedKg = distanceKm * tripsPerWeek * deltaFactor;
    expect(Number(weeklyAvoidedKg.toFixed(2))).toBe(12.30);

    const annualAvoidedKg = weeklyAvoidedKg * 52;
    expect(Math.round(annualAvoidedKg)).toBe(640);
  });

  it('calculates avoided fuel liters and economic savings accurately', () => {
    const distanceKm = 20;
    const tripsPerWeek = 5;
    const fuelLitersPerKm = 0.08;
    const costPerLiter = 1.25;

    const weeklyFuelLiters = distanceKm * tripsPerWeek * fuelLitersPerKm; // 8 Liters
    const annualFuelLiters = weeklyFuelLiters * 52; // 416 Liters
    const annualCostSaved = annualFuelLiters * costPerLiter; // $520

    expect(weeklyFuelLiters).toBe(8);
    expect(annualFuelLiters).toBe(416);
    expect(annualCostSaved).toBe(520);
  });
});
