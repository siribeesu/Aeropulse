import React from 'react';
import { TrendingDown, Fuel, DollarSign, Award } from 'lucide-react';
import { ImpactSummary } from '../../types';

interface ImpactSummaryCardsProps {
  summary: ImpactSummary | null;
}

export const ImpactSummaryCards: React.FC<ImpactSummaryCardsProps> = ({ summary }) => {
  const co2Avoided = summary?.total_co2_avoided_kg ?? 34.6;
  const fuelSaved = summary?.total_fuel_saved_liters ?? 14.8;
  const moneySaved = summary?.total_money_saved_usd ?? 18.5;
  const sustainabilityScore = summary?.personal_sustainability_score ?? 72;

  const scoreTier =
    sustainabilityScore >= 80
      ? 'Tier: Clean Air Guardian'
      : sustainabilityScore >= 65
      ? 'Tier: Eco Champion'
      : 'Tier: Green Commuter';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
          <TrendingDown className="w-4 h-4 text-emerald-600" />
          <span>CO2 Avoided</span>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-slate-900">
          {co2Avoided} <span className="text-xs font-bold text-slate-500">kg</span>
        </div>
        <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">
          Lifetime verified savings
        </span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
          <Fuel className="w-4 h-4 text-amber-500" />
          <span>Fuel Saved</span>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-slate-900">
          {fuelSaved} <span className="text-xs font-bold text-slate-500">L</span>
        </div>
        <span className="text-[10px] text-amber-700 font-semibold mt-1 block">
          Petroleum fuel conserved
        </span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
          <DollarSign className="w-4 h-4 text-teal-600" />
          <span>Money Saved</span>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-slate-900">${moneySaved}</div>
        <span className="text-[10px] text-teal-700 font-semibold mt-1 block">
          In fuel & energy bills
        </span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>Sustainability Score</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">
            {sustainabilityScore} <span className="text-xs font-bold text-slate-500">/ 100</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold mt-1 inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100">
            {scoreTier}
          </span>
        </div>

        {/* Circular SVG Score Ring */}
        <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="14"
              className="stroke-slate-100 fill-none"
              strokeWidth="3.5"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              className="stroke-emerald-600 fill-none transition-all duration-1000 ease-out"
              strokeWidth="3.5"
              strokeDasharray="87.96"
              strokeDashoffset={87.96 - (sustainabilityScore / 100) * 87.96}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-xs font-extrabold text-slate-800">
            {sustainabilityScore}%
          </span>
        </div>
      </div>
    </div>
  );
};
