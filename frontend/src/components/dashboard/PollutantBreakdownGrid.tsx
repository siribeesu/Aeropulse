import React, { useState } from 'react';
import { Pollutants } from '../../types';
import { WHO_POLLUTANT_BENCHMARKS, getPollutantDangerLevel } from '../../constants/aqi';

interface PollutantBreakdownGridProps {
  pollutants: Pollutants;
}

export const PollutantBreakdownGrid: React.FC<PollutantBreakdownGridProps> = ({ pollutants }) => {
  const [activePollutant, setActivePollutant] = useState<string | null>(null);

  const pollutantItems = [
    { key: 'pm2_5', value: pollutants.pm2_5 },
    { key: 'pm10', value: pollutants.pm10 },
    { key: 'no2', value: pollutants.no2 },
    { key: 'o3', value: pollutants.o3 },
    { key: 'so2', value: pollutants.so2 },
    { key: 'co', value: pollutants.co }
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            Pollutant Concentrations & WHO Safety Guidelines
          </h3>
          <p className="text-xs text-slate-600">
            Real-time mass concentrations compared against World Health Organization 24-hr benchmarks
          </p>
        </div>
        <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
          µg/m³
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {pollutantItems.map(({ key, value }) => {
          const benchmark = WHO_POLLUTANT_BENCHMARKS[key];
          if (!benchmark) return null;

          const ratio = (value / benchmark.whoLimit) * 100;
          const dangerLevel = getPollutantDangerLevel(key, value);

          return (
            <div
              key={benchmark.name}
              onClick={() => setActivePollutant(activePollutant === benchmark.name ? null : benchmark.name)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                dangerLevel === 'danger'
                  ? 'bg-rose-50/50 border-rose-200 hover:border-rose-300'
                  : dangerLevel === 'warning'
                  ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300'
                  : 'bg-slate-50 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-black text-sm text-slate-900">{benchmark.name}</span>
                  <span className="text-[10px] text-slate-600 block">{benchmark.fullName}</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-slate-900">{value}</span>
                  <span className="text-[10px] text-slate-600 ml-1">{benchmark.unit}</span>
                </div>
              </div>

              {/* Progress bar vs WHO guideline */}
              <div className="mt-3">
                <div className="flex justify-between text-[10px] text-slate-600 mb-1">
                  <span>WHO limit: {benchmark.whoLimit} {benchmark.unit}</span>
                  <span className="font-bold">{Math.round(ratio)}% of limit</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${
                      dangerLevel === 'danger'
                        ? 'bg-rose-500'
                        : dangerLevel === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, ratio)}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-600 mt-2.5 line-clamp-2">
                {benchmark.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
