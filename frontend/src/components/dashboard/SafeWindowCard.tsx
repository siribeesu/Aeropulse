import React from 'react';
import { Clock, ChevronRight } from 'lucide-react';
import { SafeWindow } from '../../types';

interface SafeWindowCardProps {
  safeWindow: SafeWindow;
  onNavigateToTab: (tab: any) => void;
}

export const SafeWindowCard: React.FC<SafeWindowCardProps> = ({
  safeWindow,
  onNavigateToTab
}) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
            Today's Natural Air Window
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 mb-4">
          <span className="text-[11px] text-slate-300 block">Recommended Ventilation Time:</span>
          <span className="text-2xl font-black text-white mt-1 block tracking-tight">
            {safeWindow.recommended_time}
          </span>
          <div className="flex items-center gap-2 mt-2">
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                safeWindow.is_advisable ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
              }`}
            >
              {safeWindow.is_advisable ? 'Feasible Window' : 'Caution Required'}
            </span>
            <span className="text-xs text-slate-300 font-mono">
              Exp. AQI: {safeWindow.expected_aqi}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{safeWindow.advice}</p>
      </div>

      <div className="pt-4 border-t border-white/10 mt-4 space-y-2">
        <button
          onClick={() => onNavigateToTab('indoor')}
          className="w-full py-2 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
        >
          <span>Explore Indoor Air Guide</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onNavigateToTab('planner')}
          className="w-full py-2 px-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
        >
          <span>View Full Daily Routine</span>
        </button>
      </div>
    </div>
  );
};
