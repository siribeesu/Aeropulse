import React from 'react';
import { LucideIcon, Clock, Leaf, CheckCircle2, Circle } from 'lucide-react';
import { RoutineItem } from '../../types';

interface RoutineDiurnalBlockProps {
  blockKey: string;
  timeSlot: string;
  icon: LucideIcon;
  color: string;
  badgeBg: string;
  plan?: RoutineItem;
  isCurrent: boolean;
  isDone: boolean;
  onToggleComplete: (key: string) => void;
}

export const RoutineDiurnalBlock: React.FC<RoutineDiurnalBlockProps> = ({
  blockKey,
  timeSlot,
  icon: Icon,
  color,
  badgeBg,
  plan,
  isCurrent,
  isDone,
  onToggleComplete,
}) => {
  return (
    <div
      className={`bg-white rounded-3xl p-6 border transition-all duration-200 flex flex-col justify-between ${
        isCurrent
          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
          : isDone
          ? 'border-slate-200 bg-slate-50/40 opacity-95 shadow-xs'
          : 'border-slate-200/80 shadow-xs hover:shadow-md'
      }`}
    >
      <div>
        {/* Time slot header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl bg-gradient-to-br ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs text-slate-800">{timeSlot}</span>
                {isCurrent && (
                  <span className="px-1.5 py-0.2 rounded-md bg-emerald-600 text-white font-extrabold text-[9px] uppercase tracking-wider flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                    Now
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeBg}`}>
              {plan?.protection_tier || 'Active'}
            </span>

            {/* Interactive Habit Checkbox Button */}
            <button
              onClick={() => onToggleComplete(blockKey)}
              title={isDone ? 'Mark as uncompleted' : 'Mark as completed'}
              className={`p-1.5 rounded-xl border transition ${
                isDone
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
              ) : (
                <Circle className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Plan Title & Recommendation */}
        <div className="mt-4 space-y-2">
          <h3 className={`font-bold text-sm ${isDone ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
            {plan?.title}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {plan?.recommendation}
          </p>
        </div>
      </div>

      {/* Timing & Eco footer */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Optimal Period:
          </span>
          <span className="font-bold text-slate-800 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-200">
            {plan?.best_time}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-900 flex items-center gap-2">
          <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            <strong>Eco Tip:</strong> {plan?.eco_tip}
          </span>
        </div>
      </div>
    </div>
  );
};
