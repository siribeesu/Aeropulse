import React from 'react';
import { Calendar } from 'lucide-react';
import { DailyTrend } from '../../types';

interface DailyForecastListProps {
  dailyTrends: DailyTrend[];
}

export const DailyForecastList: React.FC<DailyForecastListProps> = ({ dailyTrends }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          7-Day Pollution Forecast
        </h3>
        <span className="text-xs text-slate-600">
          Model projections based on atmospheric pressure and wind vectors
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
        {dailyTrends.map((day, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-2xl border text-center transition flex flex-col justify-between ${
              day.avg_aqi > 200
                ? 'bg-rose-50/70 border-rose-200'
                : day.avg_aqi > 100
                ? 'bg-amber-50/70 border-amber-200'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div>
              <span className="text-xs font-bold text-slate-800">{day.day_name}</span>
              <span className="text-[10px] text-slate-600 block">{day.date.split('-').slice(1).join('/')}</span>
            </div>

            <div className="my-2">
              <span className="text-xl font-black text-slate-900">{day.avg_aqi}</span>
              <span className="text-[10px] font-bold block text-slate-600 mt-0.5">{day.category}</span>
            </div>

            <div className="text-[10px] text-slate-600 font-mono">
              PM2.5: {day.max_pm2_5}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
