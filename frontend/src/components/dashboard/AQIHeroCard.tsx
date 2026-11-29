import React from 'react';
import { HeartPulse } from 'lucide-react';
import { AirQualityData } from '../../types';
import { getAqiTheme } from '../../constants/aqi';

interface AQIHeroCardProps {
  airData: AirQualityData;
}

export const AQIHeroCard: React.FC<AQIHeroCardProps> = ({ airData }) => {
  const { pollutants, safe_window_today } = airData;
  const theme = getAqiTheme(pollutants.aqi_us);
  const StatusIcon = theme.icon;

  return (
    <div
      className={`lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${theme.bgGlow} border ${theme.border} shadow-sm relative overflow-hidden flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-slate-600">
            Air Quality Index (US EPA Standard)
          </span>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-5xl sm:text-7xl font-black text-slate-900 tracking-tight">
              {pollutants.aqi_us}
            </span>
            <span className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-extrabold shadow-xs ${theme.badge}`}>
              {pollutants.aqi_category}
            </span>
          </div>

          {/* Visual EPA Spectrum Scale Meter */}
          <div className="mt-4 space-y-1.5 max-w-lg">
            <div className="relative pt-4">
              {/* Glowing Indicator Needle */}
              <div
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500 ease-out z-10"
                style={{ left: `${Math.min(97, Math.max(3, (pollutants.aqi_us / 400) * 100))}%` }}
              >
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-slate-900 text-white shadow-xs">
                  {pollutants.aqi_us}
                </span>
                <span className="w-1.5 h-1.5 rotate-45 bg-slate-900 -mt-0.5" />
              </div>

              {/* 6-segment color gradient bar */}
              <div className="h-2.5 w-full rounded-full overflow-hidden flex shadow-inner bg-slate-200">
                <div className="w-[12.5%] bg-emerald-500" title="Good (0-50)" />
                <div className="w-[12.5%] bg-amber-400" title="Moderate (51-100)" />
                <div className="w-[12.5%] bg-orange-500" title="Unhealthy for Sensitive (101-150)" />
                <div className="w-[12.5%] bg-red-500" title="Unhealthy (151-200)" />
                <div className="w-[25%] bg-purple-600" title="Very Unhealthy (201-300)" />
                <div className="w-[25%] bg-rose-950" title="Hazardous (301-500)" />
              </div>
            </div>

            <div className="flex justify-between text-[10px] text-slate-500 font-semibold px-0.5">
              <span>0 Good</span>
              <span>50</span>
              <span>100</span>
              <span>150</span>
              <span>200</span>
              <span>300</span>
              <span>500 Hazardous</span>
            </div>
          </div>
        </div>

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md ${theme.heroBg}`}>
          <StatusIcon className="w-8 h-8" />
        </div>
      </div>

      {/* Quick Family Precautions Matrix */}
      <div className="mt-4 pt-4 border-t border-slate-200/60 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-200/70 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Mask Defense</span>
          <span className={`font-bold block mt-0.5 ${pollutants.aqi_us > 150 ? 'text-rose-700' : pollutants.aqi_us > 100 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {pollutants.aqi_us > 150 ? 'N95 Required' : pollutants.aqi_us > 100 ? 'KF94 Advised' : 'Not Required'}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-200/70 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Home Windows</span>
          <span className={`font-bold block mt-0.5 ${safe_window_today.is_advisable ? 'text-emerald-700' : 'text-rose-700'}`}>
            {safe_window_today.is_advisable ? 'Safe at 13:30' : 'Keep Sealed'}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-200/70 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Outdoor Cardio</span>
          <span className={`font-bold block mt-0.5 ${pollutants.aqi_us > 150 ? 'text-rose-700' : pollutants.aqi_us > 100 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {pollutants.aqi_us > 150 ? 'Shift Indoors' : pollutants.aqi_us > 100 ? 'Low Exertion' : 'Optimal'}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-200/70 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Air Purifier</span>
          <span className={`font-bold block mt-0.5 ${pollutants.aqi_us > 150 ? 'text-purple-700' : pollutants.aqi_us > 100 ? 'text-teal-700' : 'text-slate-700'}`}>
            {pollutants.aqi_us > 150 ? 'High Speed' : pollutants.aqi_us > 100 ? 'Medium Mode' : 'Eco Mode'}
          </span>
        </div>
      </div>

      {/* Health summary */}
      <div className="mt-6 pt-6 border-t border-slate-200/60">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <HeartPulse className="w-4 h-4 text-emerald-600" />
          Primary Health Recommendation
        </h4>
        <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed mt-1">
          {pollutants.health_recommendation}
        </p>
      </div>

      {/* Primary pollutant indicator */}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
        <span className="font-semibold text-slate-800">Dominant Pollutant:</span>
        <span className="bg-white/80 border border-slate-200 px-2 py-0.5 rounded-lg font-bold text-slate-900">
          {pollutants.primary_pollutant}
        </span>
        <span className="text-slate-600">| Fine particle load drives 88% of current inhalation toxicity.</span>
      </div>
    </div>
  );
};
