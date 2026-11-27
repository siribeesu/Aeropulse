import React, { useState, useEffect } from 'react';
import { 
  Leaf, 
  TrendingDown, 
  Fuel, 
  ArrowRight,
  ShieldCheck,
  Check,
  CheckCircle2
} from 'lucide-react';
import { SustainablePractice, UserProfile } from '../types';
import { api } from '../api';

interface SustainableLivingViewProps {
  userProfile: UserProfile | null;
  onNavigateToImpact: () => void;
}

export const SustainableLivingView: React.FC<SustainableLivingViewProps> = ({
  userProfile,
  onNavigateToImpact
}) => {
  const [practices, setPractices] = useState<SustainablePractice[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [committedIds, setCommittedIds] = useState<string[]>(['sust-1', 'sust-4']);

  useEffect(() => {
    api.getSustainablePractices(categoryFilter).then(setPractices);
  }, [categoryFilter]);

  const toggleCommitment = (id: string) => {
    setCommittedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const categories = ['All', 'Mobility', 'Clean Cooking', 'Zero Waste & Anti-Burning', 'Home Energy'];

  const committedPractices = practices.filter(p => committedIds.includes(p.id));
  const totalCommittedCO2 = committedPractices.reduce((acc, p) => acc + (p.co2_avoided_kg_annual || 0), 0);
  const totalCommittedFuel = committedPractices.reduce((acc, p) => acc + (p.fuel_saved_liters_annual || 0), 0);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5" />
              Low-Emission Lifestyles
            </span>
            <span className="text-xs text-slate-500">Root-cause urban smog reduction</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Sustainable Living Practices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tailored alternatives for {userProfile?.name || 'Resident'} in {userProfile?.city || 'your area'} to cut personal fossil combustion and household emissions.
          </p>
        </div>

        <button
          onClick={onNavigateToImpact}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center gap-2 self-start md:self-center"
        >
          <span>Calculate My Commute Savings</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Pledged Habits Impact Live Counter */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white shadow-xs border border-emerald-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shadow-inner shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Your Pledged Clean-Air Habits
              <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2 py-0.2 rounded-full font-bold">
                {committedIds.length} Active
              </span>
            </h3>
            <p className="text-xs text-emerald-100/80">
              Pledging low-emission habits eliminates localized emissions directly in your neighborhood.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="text-center px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Avoided CO2</span>
            <span className="text-sm font-black text-white">{totalCommittedCO2} kg/yr</span>
          </div>

          <div className="text-center px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
            <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider block">Fuel Conserved</span>
            <span className="text-sm font-black text-white">{totalCommittedFuel} L/yr</span>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Practices Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {practices.map((p) => {
          const isCommitted = committedIds.includes(p.id);

          return (
            <div
              key={p.id}
              className={`bg-white rounded-3xl p-6 border transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                isCommitted ? 'ring-2 ring-emerald-500/80 border-emerald-300' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {p.category}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {p.budget_level}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 mt-3">{p.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.description}</p>

                <div className="mt-4 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1.5 text-xs text-emerald-950">
                  <span className="font-bold text-[10px] uppercase text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Clean-Air Impact:
                  </span>
                  <p className="text-[11px] text-emerald-900">{p.impact_benefit}</p>
                </div>
              </div>

              {/* Annual metrics & Pledge Button */}
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-600 font-semibold">
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
                    <span>~{p.co2_avoided_kg_annual} kg CO2/yr</span>
                  </div>
                  {p.fuel_saved_liters_annual > 0 && (
                    <div className="flex items-center gap-1 text-slate-600 font-semibold">
                      <Fuel className="w-3.5 h-3.5 text-amber-500" />
                      <span>{p.fuel_saved_liters_annual} L fuel</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => toggleCommitment(p.id)}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 ${
                    isCommitted
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {isCommitted ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Committed to Habit</span>
                    </>
                  ) : (
                    <span>Pledge This Habit</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
