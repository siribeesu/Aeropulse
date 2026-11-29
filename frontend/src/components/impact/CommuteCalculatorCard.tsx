import React from 'react';
import {
  Calculator,
  Car,
  Bus,
  Bike,
  Zap,
  Layers,
  Info
} from 'lucide-react';
import { ImpactCalculationResult } from '../../types';

interface CommuteCalculatorCardProps {
  distanceKm: number;
  setDistanceKm: (dist: number) => void;
  tripsPerWeek: number;
  setTripsPerWeek: (trips: number) => void;
  baselineMode: string;
  setBaselineMode: (mode: string) => void;
  newMode: string;
  setNewMode: (mode: string) => void;
  calcResult: ImpactCalculationResult | null;
  transportOptions: string[];
}

export const CommuteCalculatorCard: React.FC<CommuteCalculatorCardProps> = ({
  distanceKm,
  setDistanceKm,
  tripsPerWeek,
  setTripsPerWeek,
  baselineMode,
  setBaselineMode,
  newMode,
  setNewMode,
  calcResult,
  transportOptions
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
      <div>
        <h2 className="font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-600" />
          Interactive Commute & Energy Simulator
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Adjust your daily journey and see projected yearly CO2 and financial returns.
        </p>
      </div>

      {/* Quick Commute Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0">
          Quick Scenarios:
        </span>
        <button
          type="button"
          onClick={() => {
            setBaselineMode('Petrol Car');
            setNewMode('Metro / Train');
            setDistanceKm(15);
            setTripsPerWeek(5);
          }}
          className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
        >
          Subway/Metro (15 km)
        </button>
        <button
          type="button"
          onClick={() => {
            setBaselineMode('Petrol Car');
            setNewMode('Bicycle / Walk');
            setDistanceKm(5);
            setTripsPerWeek(5);
          }}
          className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
        >
          Cycling / Walk (5 km)
        </button>
        <button
          type="button"
          onClick={() => {
            setBaselineMode('Petrol Car');
            setNewMode('City Bus');
            setDistanceKm(12);
            setTripsPerWeek(5);
          }}
          className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
        >
          Clean Bus (12 km)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Baseline Mode */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Current Baseline Mode
          </label>
          <select
            value={baselineMode}
            onChange={(e) => setBaselineMode(e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {transportOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* New Green Mode */}
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            New Sustainable Mode
          </label>
          <select
            value={newMode}
            onChange={(e) => setNewMode(e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {transportOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Distance Slider */}
        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>One-Way Distance</span>
            <span className="font-mono text-emerald-700 font-bold">{distanceKm} km</span>
          </div>
          <input
            type="range"
            min="1"
            max="60"
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Trips per week */}
        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>Trips / Week</span>
            <span className="font-mono text-emerald-700 font-bold">{tripsPerWeek} days</span>
          </div>
          <input
            type="range"
            min="1"
            max="14"
            value={tripsPerWeek}
            onChange={(e) => setTripsPerWeek(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>
      </div>

      {/* Dynamic Results Highlight */}
      {calcResult && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-800 block">
              Annual CO2 Avoided
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-950">
              {calcResult.co2_avoided_kg_per_year} <span className="text-xs font-normal">kg</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-800 block">
              Annual Fuel Conserved
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-950">
              {calcResult.fuel_saved_liters_per_year} <span className="text-xs font-normal">L</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase text-emerald-800 block">
              Annual Cost Savings
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-950">
              ${calcResult.money_saved_per_year}
            </span>
          </div>
        </div>
      )}

      {/* Side-by-Side Commute Emissions Comparison */}
      <div className="pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-emerald-600" />
            Side-by-Side Commute Emissions for {distanceKm} km
          </h4>
          <span className="text-[10px] text-slate-400 font-medium">Per one-way journey</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 font-bold mb-1">
              <Car className="w-3.5 h-3.5 text-slate-500" />
              <span>Petrol Car</span>
            </div>
            <div className="text-lg font-black text-slate-900">
              {(distanceKm * 0.17).toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-slate-500">kg CO2</span>
            </div>
            <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">
              Baseline (100%)
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs">
            <div className="flex items-center gap-1.5 text-amber-900 font-bold mb-1">
              <span>Two-Wheeler</span>
            </div>
            <div className="text-lg font-black text-amber-950">
              {(distanceKm * 0.075).toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-amber-700">kg CO2</span>
            </div>
            <span className="text-[10px] text-amber-800 font-bold block mt-0.5">-56% emissions</span>
          </div>

          <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-xs">
            <div className="flex items-center gap-1.5 text-teal-900 font-bold mb-1">
              <Bus className="w-3.5 h-3.5 text-teal-600" />
              <span>City Bus</span>
            </div>
            <div className="text-lg font-black text-teal-950">
              {(distanceKm * 0.068).toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-teal-700">kg CO2</span>
            </div>
            <span className="text-[10px] text-teal-800 font-bold block mt-0.5">-60% emissions</span>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-900 font-bold mb-1">
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Metro / Train</span>
            </div>
            <div className="text-lg font-black text-emerald-950">
              {(distanceKm * 0.033).toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-emerald-700">kg CO2</span>
            </div>
            <span className="text-[10px] text-emerald-800 font-bold block mt-0.5">-81% emissions</span>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-100/70 border border-emerald-300 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-950 font-bold mb-1">
              <Bike className="w-3.5 h-3.5 text-emerald-700" />
              <span>Cycle / Walk</span>
            </div>
            <div className="text-lg font-black text-emerald-950">
              0.00 <span className="text-[11px] font-normal text-emerald-700">kg CO2</span>
            </div>
            <span className="text-[10px] text-emerald-900 font-bold block mt-0.5">
              100% Zero tailpipe
            </span>
          </div>
        </div>
      </div>

      {/* Scientific Distinction Note */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white space-y-2 shadow-md">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-emerald-400 shrink-0" />
          <h4 className="font-extrabold text-sm text-white">
            Scientific Distinction Note: Global CO2 vs Local AQI
          </h4>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {calcResult?.distinction_note ||
            'Greenhouse gases (CO2e) disperse into the global atmosphere and drive long-term planetary warming. In contrast, fine particulate matter (PM2.5, PM10) and NO2 are localized pollutants concentrated near the ground. While individual transit choices immediately eliminate tailpipe exhaust on your street and avoid CO2 buildup, regional AQI is governed by aggregate city-wide emissions, industrial plants, crop residue burning, and seasonal atmospheric thermal inversions. No single individual\'s commute directly changes a city\'s AQI number, but collective shifts transform urban air.'}
        </p>
      </div>
    </div>
  );
};
