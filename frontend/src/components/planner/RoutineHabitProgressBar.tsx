import React from 'react';
import { CheckSquare } from 'lucide-react';

interface RoutineHabitProgressBarProps {
  completedCount: number;
  totalCount: number;
}

export const RoutineHabitProgressBar: React.FC<RoutineHabitProgressBarProps> = ({
  completedCount,
  totalCount,
}) => {
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner shrink-0">
          <CheckSquare className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Clean-Air Habits Progress:{' '}
            <span className="text-emerald-700">
              {completedCount} of {totalCount} completed
            </span>
          </h3>
          <p className="text-xs text-slate-500">
            Check off your precautions throughout the day to protect your respiratory health
          </p>
        </div>
      </div>

      <div className="w-full sm:w-48 flex items-center gap-3">
        <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden shadow-inner border border-slate-200">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="text-xs font-bold text-slate-700 shrink-0 w-8 text-right">
          {progressPercent}%
        </span>
      </div>
    </div>
  );
};
