import React from 'react';
import { Calculator } from 'lucide-react';
import { CADRCalculationResult, AirQualityData } from '../../types';

interface CADRCalculatorCardProps {
  airData: AirQualityData;
  roomLength: number;
  setRoomLength: (val: number) => void;
  roomWidth: number;
  setRoomWidth: (val: number) => void;
  ceilingHeight: number;
  setCeilingHeight: (val: number) => void;
  ach: number;
  setAch: (val: number) => void;
  cadrResult: CADRCalculationResult | null;
}

export const CADRCalculatorCard: React.FC<CADRCalculatorCardProps> = ({
  airData,
  roomLength,
  setRoomLength,
  roomWidth,
  setRoomWidth,
  ceilingHeight,
  setCeilingHeight,
  ach,
  setAch,
  cadrResult,
}) => {
  return (
    <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-md">
      <div className="flex items-center gap-2 mb-2">
        <Calculator className="w-5 h-5 text-emerald-300" />
        <h3 className="font-extrabold text-base sm:text-lg text-white">
          Interactive HEPA Air Purifier CADR Sizing Calculator
        </h3>
      </div>
      <p className="text-xs text-emerald-100/90 leading-relaxed max-w-2xl">
        Under-sizing an air purifier leaves dangerous fine particulates in the room. Calculate the exact Clean Air Delivery Rate (CADR in CFM and m³/h) required for 4 to 5 Air Changes per Hour (ACH).
      </p>

      {/* Room Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pt-3 text-xs">
        <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider shrink-0">
          Room Presets:
        </span>
        <button
          type="button"
          onClick={() => { setRoomLength(10); setRoomWidth(10); setCeilingHeight(9); }}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold border border-white/15 transition shrink-0"
        >
          Nursery / Study (10×10 ft)
        </button>
        <button
          type="button"
          onClick={() => { setRoomLength(14); setRoomWidth(12); setCeilingHeight(9); }}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold border border-white/15 transition shrink-0"
        >
          Master Bedroom (14×12 ft)
        </button>
        <button
          type="button"
          onClick={() => { setRoomLength(20); setRoomWidth(16); setCeilingHeight(9); }}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold border border-white/15 transition shrink-0"
        >
          Living Room (20×16 ft)
        </button>
        <button
          type="button"
          onClick={() => { setRoomLength(28); setRoomWidth(18); setCeilingHeight(10); setAch(5); }}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold border border-white/15 transition shrink-0"
        >
          Open Living/Dining (28×18 ft)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <div>
          <label className="text-xs font-semibold text-emerald-200 block mb-1">Room Length (ft)</label>
          <input
            type="number"
            min="5"
            max="60"
            value={roomLength}
            onChange={(e) => setRoomLength(Number(e.target.value))}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-emerald-200 block mb-1">Room Width (ft)</label>
          <input
            type="number"
            min="5"
            max="60"
            value={roomWidth}
            onChange={(e) => setRoomWidth(Number(e.target.value))}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-emerald-200 block mb-1">Ceiling Height (ft)</label>
          <input
            type="number"
            min="7"
            max="16"
            value={ceilingHeight}
            onChange={(e) => setCeilingHeight(Number(e.target.value))}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-emerald-200 block mb-1">Air Changes / Hour</label>
          <select
            value={ach}
            onChange={(e) => setAch(Number(e.target.value))}
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <option value="3" className="text-slate-900">3 ACH (Mild)</option>
            <option value="4" className="text-slate-900">4 ACH (Recommended for Smog)</option>
            <option value="5" className="text-slate-900">5 ACH (Severe Smog / Allergies)</option>
          </select>
        </div>
      </div>

      {/* Calculation Result Callout */}
      {cadrResult && (
        <div className="mt-6 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] text-emerald-200 uppercase font-bold tracking-wider">
              Recommended Purifier Rating ({cadrResult.room_volume_cu_ft} cu ft volume at {cadrResult.ach_target} ACH)
            </span>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-3xl sm:text-4xl font-black text-white">
                {cadrResult.recommended_cadr_m3h} <span className="text-base font-semibold text-emerald-200">m³/h</span>
              </span>
              <span className="text-sm font-semibold text-emerald-300">
                ({cadrResult.recommended_cadr_cfm} CFM)
              </span>
            </div>
          </div>
          <p className="text-xs text-emerald-100 max-w-md">
            {cadrResult.guidance}
          </p>
        </div>
      )}

      {/* Dynamic Purifier Speed & Maintenance Advisory based on AQI */}
      <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-white/10 border border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">Fan Speed for Today</span>
          <span className="text-sm font-bold text-white mt-0.5 block">
            {airData.pollutants.aqi_us > 150 ? 'Turbo / Maximum (24/7)' : airData.pollutants.aqi_us > 100 ? 'Medium-High Continuous' : 'Auto / Silent Eco'}
          </span>
          <span className="text-[10px] text-emerald-300 block mt-0.5">Based on {airData.pollutants.aqi_us} AQI</span>
        </div>

        <div className="p-3 rounded-xl bg-white/10 border border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">Pre-Filter Vacuum Schedule</span>
          <span className="text-sm font-bold text-white mt-0.5 block">
            {airData.pollutants.aqi_us > 150 ? 'Every 7-10 Days (Heavy Smog)' : 'Every 14-21 Days'}
          </span>
          <span className="text-[10px] text-emerald-300 block mt-0.5">Removes pet hair & coarse dust</span>
        </div>

        <div className="p-3 rounded-xl bg-white/10 border border-white/10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">True HEPA Lifespan</span>
          <span className="text-sm font-bold text-white mt-0.5 block">
            {airData.pollutants.aqi_us > 150 ? '3-4 Months Replacement' : '6-8 Months Standard'}
          </span>
          <span className="text-[10px] text-emerald-300 block mt-0.5">High PM2.5 saturates fibers faster</span>
        </div>
      </div>
    </div>
  );
};
