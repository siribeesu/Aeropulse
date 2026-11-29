import React, { useState } from 'react';

export const LandingCommuteSimulator: React.FC = () => {
  const [demoDistance, setDemoDistance] = useState(15);

  const calculatedYearlyCo2 = (demoDistance * 5 * 52 * (0.192 - 0.028)).toFixed(1);
  const calculatedYearlyFuel = (demoDistance * 5 * 52 * 0.08).toFixed(1);
  const calculatedMoney = (Number(calculatedYearlyFuel) * 1.25).toFixed(0);

  return (
    <section id="calculator" className="py-16 bg-slate-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
              Interactive Emissions Sandbox
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              See Your Annual Environmental & Financial Return
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Switching just one petrol vehicle commute to electric metro transit immediately cuts urban
              roadside black carbon and prevents kilograms of greenhouse gas accumulation.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-xs font-semibold text-emerald-200">
                <span>One-Way Commute Distance:</span>
                <span className="font-bold text-white text-sm">{demoDistance} km</span>
              </div>
              <input
                type="range"
                min="3"
                max="45"
                value={demoDistance}
                onChange={(e) => setDemoDistance(Number(e.target.value))}
                aria-label="One-Way Commute Distance in Kilometers"
                className="w-full accent-emerald-400"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/10">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">
                  Avoided CO₂ / Year
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  {calculatedYearlyCo2} <span className="text-xs font-normal">kg</span>
                </span>
                <span className="text-[10px] text-emerald-200 mt-1 block">DEFRA factor standard</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">Fuel Conserved</span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  {calculatedYearlyFuel} <span className="text-xs font-normal">liters</span>
                </span>
                <span className="text-[10px] text-emerald-200 mt-1 block">Petroleum combustion</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">Money Saved</span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  ${calculatedMoney}
                </span>
                <span className="text-[10px] text-emerald-200 mt-1 block">Direct fuel expenses</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">Tree Equivalent</span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  {(Number(calculatedYearlyCo2) / 21.8).toFixed(1)}{' '}
                  <span className="text-xs font-normal">trees</span>
                </span>
                <span className="text-[10px] text-emerald-200 mt-1 block">Annual CO₂ absorption</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
