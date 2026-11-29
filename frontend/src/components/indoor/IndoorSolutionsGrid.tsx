import React from 'react';
import { Filter, Check } from 'lucide-react';
import { IndoorSolution } from '../../types';

interface IndoorSolutionsGridProps {
  solutions: IndoorSolution[];
  selectedCategory: 'All' | 'Free' | 'Low-budget' | 'Advanced';
  setSelectedCategory: (cat: 'All' | 'Free' | 'Low-budget' | 'Advanced') => void;
}

export const IndoorSolutionsGrid: React.FC<IndoorSolutionsGridProps> = ({
  solutions,
  selectedCategory,
  setSelectedCategory,
}) => {
  return (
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
        {solutions.map((sol) => (
          <div
            key={sol.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                    sol.category === 'Free'
                      ? 'bg-emerald-100 text-emerald-800'
                      : sol.category === 'Low-budget'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-purple-100 text-purple-800'
                  }`}
                >
                  {sol.cost_tier}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">ID: {sol.id}</span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 mt-3">{sol.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{sol.action}</p>

              <div className="mt-4 space-y-2">
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-950">
                  <span className="font-bold block text-[10px] uppercase text-emerald-800">
                    Expected Benefit:
                  </span>
                  <p className="text-[11px] mt-0.5">{sol.benefit}</p>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <span className="font-bold block text-[10px] uppercase text-slate-500">
                    Known Limitation:
                  </span>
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
  );
};
