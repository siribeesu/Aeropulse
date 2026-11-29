import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calculator, 
  Plus
} from 'lucide-react';
import { ImpactSummary, ImpactLogItem, UserProfile, ImpactCalculationResult } from '../types';
import { api } from '../api';
import { ImpactSummaryCards } from '../components/impact/ImpactSummaryCards';
import { CommuteCalculatorCard } from '../components/impact/CommuteCalculatorCard';
import { ImpactWeeklyChart } from '../components/impact/ImpactWeeklyChart';
import { ImpactLogModal } from '../components/impact/ImpactLogModal';

interface ImpactTrackerViewProps {
  userProfile: UserProfile | null;
}

const TRANSPORT_OPTIONS = [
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

export const ImpactTrackerView: React.FC<ImpactTrackerViewProps> = ({ userProfile }) => {
  // Calculator Interactive Inputs
  const [distanceKm, setDistanceKm] = useState<number>(16);
  const [tripsPerWeek, setTripsPerWeek] = useState<number>(5);
  const [baselineMode, setBaselineMode] = useState<string>('Petrol Car');
  const [newMode, setNewMode] = useState<string>('Metro / Train');
  const electricityKwh = 20;

  // Live Calculator Output
  const [calcResult, setCalcResult] = useState<ImpactCalculationResult | null>(null);
  const [summary, setSummary] = useState<ImpactSummary | null>(null);
  const [logs, setLogs] = useState<ImpactLogItem[]>([]);
  const [showLogModal, setShowLogModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const sum = await api.getImpactSummary();
      setSummary(sum);
      const l = await api.getImpactLogs();
      setLogs(l || []);
    } catch (e) {
      console.error('Failed to load impact data:', e);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    let isMounted = true;
    api.calculateImpact({
      action_type: 'transit_shift',
      distance_km: distanceKm,
      trips_per_week: tripsPerWeek,
      baseline_mode: baselineMode,
      new_mode: newMode,
      electricity_kwh_reduced_monthly: electricityKwh
    })
      .then((res) => {
        if (isMounted) setCalcResult(res);
      })
      .catch((err) => {
        console.error('Failed to calculate impact projection:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [distanceKm, tripsPerWeek, baselineMode, newMode, electricityKwh]);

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
            {userProfile?.name ? `Personal ledger for ${userProfile.name} in ${userProfile.city}: ` : ''}
            Measure avoided greenhouse gas emissions, fuel conservation, and economic savings.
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
      <ImpactSummaryCards summary={summary} />

      {/* Interactive Commute & Home Energy Simulator */}
      <CommuteCalculatorCard
        distanceKm={distanceKm}
        setDistanceKm={setDistanceKm}
        tripsPerWeek={tripsPerWeek}
        setTripsPerWeek={setTripsPerWeek}
        baselineMode={baselineMode}
        setBaselineMode={setBaselineMode}
        newMode={newMode}
        setNewMode={setNewMode}
        calcResult={calcResult}
        transportOptions={TRANSPORT_OPTIONS}
      />

      {/* Weekly Progress Chart & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ImpactWeeklyChart data={summary?.weekly_chart || []} />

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
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-800">
                        {log.notes || `${log.distance_km}km ${log.new_mode}`}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        {log.date} | Shifted from {log.baseline_mode}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700">+{log.co2_avoided_kg} kg CO2</span>
                      <span className="text-[10px] text-slate-500 block">{log.fuel_saved_liters} L fuel</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-500">
                  No personal actions logged yet. Click &quot;Log Clean-Air Action&quot; to track your first sustainable trip!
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
      <ImpactLogModal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        onLogSaved={loadData}
        transportOptions={TRANSPORT_OPTIONS}
      />
    </div>
  );
};
