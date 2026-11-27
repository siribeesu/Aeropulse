import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Wind, 
  Sparkles, 
  Calculator, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Filter, 
  DollarSign, 
  Layers, 
  Flower2, 
  Check, 
  ArrowRight 
} from 'lucide-react';
import { AirQualityData, IndoorSolution, IndoorPlant } from '../types';
import { api } from '../api';

interface IndoorAirViewProps {
  airData: AirQualityData;
}

export const IndoorAirView: React.FC<IndoorAirViewProps> = ({ airData }) => {
  const [solutions, setSolutions] = useState<IndoorSolution[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Free' | 'Low-budget' | 'Advanced'>('All');
  
  // CADR Calculator state
  const [roomLength, setRoomLength] = useState<number>(14);
  const [roomWidth, setRoomWidth] = useState<number>(12);
  const [ceilingHeight, setCeilingHeight] = useState<number>(9);
  const [ach, setAch] = useState<number>(4);
  const [cadrResult, setCadrResult] = useState<any>(null);

  // Plants state
  const [plantsData, setPlantsData] = useState<{ plants: IndoorPlant[]; scientific_summary: string } | null>(null);
  const [showPlantsTab, setShowPlantsTab] = useState(false);

  useEffect(() => {
    api.getIndoorSolutions().then(setSolutions);
    api.getIndoorPlants().then(setPlantsData);
  }, []);

  const handleCalculateCADR = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const res = await api.calculatePurifierCADR(roomLength, roomWidth, ceilingHeight, ach);
      setCadrResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    handleCalculateCADR();
  }, [roomLength, roomWidth, ceilingHeight, ach]);

  const filteredSolutions = selectedCategory === 'All' 
    ? solutions 
    : solutions.filter(s => s.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5" />
              Indoor Air Sanctuary
            </span>
            <span className="text-xs text-slate-500">Defense against outdoor particulate infiltration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Indoor Air Quality (IAQ) Assistant
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real solutions categorized by budget with scientifically validated benefits and limitations.
          </p>
        </div>

        {/* Plant vs Solutions Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            onClick={() => setShowPlantsTab(false)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              !showPlantsTab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tiered Solutions
          </button>
          <button
            onClick={() => setShowPlantsTab(true)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${
              showPlantsTab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Plants Guide</span>
          </button>
        </div>
      </div>

      {/* Interactive HEPA CADR Sizing Calculator Card */}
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
                Recommended Purifier Rating ({cadrResult.room_area_sqft} sq ft / {cadrResult.room_area_sqm} m²)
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
              {cadrResult.rule_of_thumb}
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

      {/* MAIN CONTENT: EITHER PLANTS GUIDE OR TIERED SOLUTIONS */}
      {showPlantsTab ? (
        <div className="space-y-6">
          {/* Scientific Disclaimer on Plants */}
          <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
            <h4 className="font-bold text-sm flex items-center gap-2 text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Scientific Consensus: Plants vs Urban Smog
            </h4>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              {plantsData?.scientific_summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plantsData?.plants.map((plant, idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Flower2 className="w-4 h-4 text-emerald-600" />
                      {plant.name}
                    </h3>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {plant.care_level}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-bold text-[11px] text-slate-800 block mb-0.5">Scientific Benefit:</span>
                      <p className="text-xs text-slate-600">{plant.scientific_fact}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100">
                      <span className="font-bold text-[11px] text-rose-950 block mb-0.5">Realistic Limitation:</span>
                      <p className="text-xs text-rose-900">{plant.realistic_limitation}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">Best Placement:</span> {plant.best_placement}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Solution Filters */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-700">Filter Solutions by Budget:</span>
            </div>

            <div className="flex gap-2">
              {(['All', 'Free', 'Low-budget', 'Advanced'] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => setSelectedCategory(tier)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                    selectedCategory === tier
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Solution Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSolutions.map((sol) => (
              <div
                key={sol.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      sol.category === 'Free'
                        ? 'bg-emerald-100 text-emerald-800'
                        : sol.category === 'Low-budget'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {sol.cost_tier}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">ID: {sol.id}</span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 mt-3">{sol.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{sol.action}</p>

                  <div className="mt-4 space-y-2">
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-950">
                      <span className="font-bold block text-[10px] uppercase text-emerald-800">Expected Benefit:</span>
                      <p className="text-[11px] mt-0.5">{sol.benefit}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <span className="font-bold block text-[10px] uppercase text-slate-500">Known Limitation:</span>
                      <p className="text-[11px] mt-0.5 text-slate-600">{sol.limitation}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Verified IAQ Method</span>
                  <Check className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
