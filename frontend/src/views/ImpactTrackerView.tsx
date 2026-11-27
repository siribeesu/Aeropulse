import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  TrendingDown, 
  Fuel, 
  DollarSign,
  Award, 
  Info, 
  Plus, 
  Car, 
  Bus, 
  Bike, 
  Zap,
  Layers
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { ImpactSummary, ImpactLogItem, UserProfile } from '../types';
import { api } from '../api';

interface ImpactTrackerViewProps {
  userProfile: UserProfile | null;
}

export const ImpactTrackerView: React.FC<ImpactTrackerViewProps> = ({ userProfile }) => {
  // Calculator Interactive Inputs
  const [distanceKm, setDistanceKm] = useState<number>(16);
  const [tripsPerWeek, setTripsPerWeek] = useState<number>(5);
  const [baselineMode, setBaselineMode] = useState<string>('Petrol Car');
  const [newMode, setNewMode] = useState<string>('Metro / Train');
  const electricityKwh = 20;

  // Live Calculator Output
  const [calcResult, setCalcResult] = useState<any>(null);
  const [summary, setSummary] = useState<ImpactSummary | null>(null);
  const [logs, setLogs] = useState<ImpactLogItem[]>([]);
  const [showLogModal, setShowLogModal] = useState(false);
  
  // New Log Form
  const [logDist, setLogDist] = useState(15);
  const [logBase, setLogBase] = useState('Petrol Car');
  const [logNew, setLogNew] = useState('Metro / Train');
  const [logNotes, setLogNotes] = useState('');

  const loadData = async () => {
    try {
      const sum = await api.getImpactSummary();
      setSummary(sum);
      const l = await api.getImpactLogs();
      setLogs(l || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    let isMounted = true;
    api.getImpactSummary().then(sum => {
      if (isMounted) setSummary(sum);
    }).catch(console.error);

    api.getImpactLogs().then(l => {
      if (isMounted) setLogs(l || []);
    }).catch(console.error);

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.calculateImpact({
      action_type: 'transit_shift',
      distance_km: distanceKm,
      trips_per_week: tripsPerWeek,
      baseline_mode: baselineMode,
      new_mode: newMode,
      electricity_kwh_reduced_monthly: electricityKwh
    }).then(res => {
      if (isMounted) setCalcResult(res);
    }).catch(console.error);

    return () => { isMounted = false; };
  }, [distanceKm, tripsPerWeek, baselineMode, newMode, electricityKwh]);

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.logImpactAction({
        action_type: 'transit_shift',
        distance_km: logDist,
        baseline_mode: logBase,
        new_mode: logNew,
        notes: logNotes || `Commuted ${logDist}km via ${logNew}`
      });
      setShowLogModal(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const transportOptions = [
    'Petrol Car',
    'Diesel Car',
    'Two-Wheeler',
    'Metro / Train',
    'City Bus',
    'Carpool (2 riders)',
    'Carpool (3+ riders)',
    'Bicycle / Walk',
    'Avoided Trip'
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" />
              Direct Environmental Calculator
            </span>
            <span className="text-xs text-slate-500">DEFRA & EPA Transparent Emission Physics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Personal Impact & Emissions Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {userProfile?.name ? `Personal ledger for ${userProfile.name} in ${userProfile.city}: ` : ''}Measure avoided greenhouse gas emissions, fuel conservation, and economic savings.
          </p>
        </div>

        <button
          onClick={() => setShowLogModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center gap-2 self-start md:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Log Clean-Air Action</span>
        </button>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <TrendingDown className="w-4 h-4 text-emerald-600" />
            <span>CO2 Avoided</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {summary?.total_co2_avoided_kg || 34.6} <span className="text-xs font-bold text-slate-500">kg</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">Lifetime verified savings</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <Fuel className="w-4 h-4 text-amber-500" />
            <span>Fuel Saved</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {summary?.total_fuel_saved_liters || 14.8} <span className="text-xs font-bold text-slate-500">L</span>
          </div>
          <span className="text-[10px] text-amber-700 font-semibold mt-1 block">Petroleum fuel conserved</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <DollarSign className="w-4 h-4 text-teal-600" />
            <span>Money Saved</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            ${summary?.total_money_saved_usd || 18.50}
          </div>
          <span className="text-[10px] text-teal-700 font-semibold mt-1 block">In fuel & energy bills</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Sustainability Score</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {summary?.personal_sustainability_score || 72} <span className="text-xs font-bold text-slate-500">/ 100</span>
            </div>
            <span className="text-[10px] text-emerald-700 font-bold mt-1 inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
              {(summary?.personal_sustainability_score || 72) >= 80 ? 'Tier: Clean Air Guardian' : (summary?.personal_sustainability_score || 72) >= 65 ? 'Tier: Eco Champion' : 'Tier: Green Commuter'}
            </span>
          </div>

          {/* Circular SVG Score Ring */}
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              {/* Background Ring */}
              <circle
                cx="18"
                cy="18"
                r="14"
                className="stroke-slate-100 fill-none"
                strokeWidth="3.5"
              />
              {/* Animated Progress Ring */}
              <circle
                cx="18"
                cy="18"
                r="14"
                className="stroke-emerald-600 fill-none transition-all duration-1000 ease-out"
                strokeWidth="3.5"
                strokeDasharray="87.96"
                strokeDashoffset={87.96 - ((summary?.personal_sustainability_score || 72) / 100) * 87.96}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-extrabold text-slate-800">
              {summary?.personal_sustainability_score || 72}%
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Commute & Home Energy Simulator */}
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
            onClick={() => { setBaselineMode('Petrol Car'); setNewMode('Metro / Train'); setDistanceKm(15); setTripsPerWeek(5); }}
            className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
          >
            Subway/Metro (15 km)
          </button>
          <button
            type="button"
            onClick={() => { setBaselineMode('Petrol Car'); setNewMode('Bicycle / Walk'); setDistanceKm(5); setTripsPerWeek(5); }}
            className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
          >
            Cycling / Walk (5 km)
          </button>
          <button
            type="button"
            onClick={() => { setBaselineMode('Petrol Car'); setNewMode('Carpool (2 riders)'); setDistanceKm(22); setTripsPerWeek(5); }}
            className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
          >
            Carpooling (22 km)
          </button>
          <button
            type="button"
            onClick={() => { setBaselineMode('Petrol Car'); setNewMode('Avoided Trip'); setDistanceKm(20); setTripsPerWeek(2); }}
            className="px-3 py-1.5 rounded-xl font-semibold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 transition shrink-0"
          >
            Remote Work (2 days/wk)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Baseline Commute Mode</label>
            <select
              value={baselineMode}
              onChange={(e) => setBaselineMode(e.target.value)}
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {transportOptions.slice(0, 3).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Adopted Sustainable Mode</label>
            <select
              value={newMode}
              onChange={(e) => setNewMode(e.target.value)}
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {transportOptions.slice(3).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>One-Way Distance:</span>
              <span className="font-bold text-emerald-700">{distanceKm} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Trips Per Week:</span>
              <span className="font-bold text-emerald-700">{tripsPerWeek} days</span>
            </div>
            <input
              type="range"
              min="1"
              max="7"
              value={tripsPerWeek}
              onChange={(e) => setTripsPerWeek(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>

        {/* Live Calculation Cards */}
        {calcResult && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Weekly Avoided CO2</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-950">
                {calcResult.co2_avoided_kg_per_week} <span className="text-xs font-normal">kg</span>
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Annual Avoided CO2</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-950">
                {calcResult.co2_avoided_kg_per_year} <span className="text-xs font-normal">kg</span>
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Annual Fuel Conserved</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-950">
                {calcResult.fuel_saved_liters_per_year} <span className="text-xs font-normal">L</span>
              </span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-800 block">Annual Cost Savings</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-950">
                ${calcResult.money_saved_per_year}
              </span>
            </div>
          </div>
        )}

        {/* Modal Multi-Mode Emissions Comparison for current distance */}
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
                {(distanceKm * 0.170).toFixed(2)} <span className="text-[11px] font-normal text-slate-500">kg CO2</span>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Baseline (100%)</span>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold mb-1">
                <span>🛵 Two-Wheeler</span>
              </div>
              <div className="text-lg font-black text-amber-950">
                {(distanceKm * 0.075).toFixed(2)} <span className="text-[11px] font-normal text-amber-700">kg CO2</span>
              </div>
              <span className="text-[10px] text-amber-800 font-bold block mt-0.5">-56% emissions</span>
            </div>

            <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-xs">
              <div className="flex items-center gap-1.5 text-teal-900 font-bold mb-1">
                <Bus className="w-3.5 h-3.5 text-teal-600" />
                <span>City Bus</span>
              </div>
              <div className="text-lg font-black text-teal-950">
                {(distanceKm * 0.068).toFixed(2)} <span className="text-[11px] font-normal text-teal-700">kg CO2</span>
              </div>
              <span className="text-[10px] text-teal-800 font-bold block mt-0.5">-60% emissions</span>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-900 font-bold mb-1">
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>Metro / Train</span>
              </div>
              <div className="text-lg font-black text-emerald-950">
                {(distanceKm * 0.033).toFixed(2)} <span className="text-[11px] font-normal text-emerald-700">kg CO2</span>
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
              <span className="text-[10px] text-emerald-900 font-bold block mt-0.5">100% Zero tailpipe</span>
            </div>
          </div>
        </div>
      </div>

      {/* CRUCIAL SCIENTIFIC REQUIREMENT: DISTINCTION NOTE */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white space-y-2 shadow-md">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-emerald-400 shrink-0" />
          <h4 className="font-extrabold text-sm text-white">
            Scientific Distinction Note: Global CO2 vs Local AQI
          </h4>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {calcResult?.distinction_note || (
            "Greenhouse gases (CO2e) disperse into the global atmosphere and drive long-term planetary warming. "
            + "In contrast, fine particulate matter (PM2.5, PM10) and NO2 are localized pollutants concentrated near the ground. "
            + "While individual transit choices immediately eliminate tailpipe exhaust on your street and avoid CO2 buildup, "
            + "regional AQI is governed by aggregate city-wide emissions, industrial plants, crop residue burning, and seasonal atmospheric thermal inversions. "
            + "No single individual's commute directly changes a city's AQI number, but collective shifts transform urban air."
          )}
        </p>
      </div>

      {/* Weekly Progress Chart & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Weekly Sustainable Trip Trajectory</h3>
          <p className="text-xs text-slate-500 mb-4">Estimated daily avoided CO2 (kg) across last 7 days</p>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.weekly_chart || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`${val} kg`, 'CO2 Avoided']}
                />
                <Bar dataKey="co2_saved" fill="#059669" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Logs List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Personal Action Log</h3>
              <span className="text-xs font-semibold text-slate-500">{logs.length} logged</span>
            </div>

            <div className="mt-4 space-y-2.5 max-h-52 overflow-y-auto">
              {logs.length > 0 ? (
                logs.map((log) => (
                  <div key={log.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{log.notes || `${log.distance_km}km ${log.new_mode}`}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{log.date} | Shifted from {log.baseline_mode}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700">+{log.co2_avoided_kg} kg CO2</span>
                      <span className="text-[10px] text-slate-500 block">{log.fuel_saved_liters} L fuel</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">
                  No personal actions logged yet. Click "Log Clean-Air Action" to track your first sustainable trip!
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowLogModal(true)}
            className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition text-center"
          >
            + Add Another Trip Record
          </button>
        </div>

      </div>

      {/* Log Action Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="font-bold text-base text-slate-900">Record a Sustainable Commute</h3>
            
            <form onSubmit={handleSaveTrip} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Distance (km)</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={logDist}
                  onChange={(e) => setLogDist(Number(e.target.value))}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Replaced Vehicle (Baseline)</label>
                <select
                  value={logBase}
                  onChange={(e) => setLogBase(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Petrol Car">Petrol Car</option>
                  <option value="Diesel Car">Diesel Car</option>
                  <option value="Two-Wheeler">Two-Wheeler</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Adopted Sustainable Mode</label>
                <select
                  value={logNew}
                  onChange={(e) => setLogNew(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Metro / Train">Metro / Train</option>
                  <option value="City Bus">City Bus</option>
                  <option value="Carpool (2 riders)">Carpool</option>
                  <option value="Bicycle / Walk">Bicycle / Walk</option>
                  <option value="Avoided Trip">Avoided Trip (Remote Work)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Took the metro to work instead of driving"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-xs"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
