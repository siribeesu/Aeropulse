import React from 'react';
import { Wind, Thermometer, Droplets, Compass } from 'lucide-react';
import { Weather } from '../../types';

interface AtmosphericConditionsCardProps {
  weather: Weather;
  isFahrenheit: boolean;
}

export const AtmosphericConditionsCard: React.FC<AtmosphericConditionsCardProps> = ({
  weather,
  isFahrenheit
}) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Wind className="w-4 h-4 text-teal-600" />
            Weather & Dispersion
          </span>
          <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-lg">
            {weather.weather_condition}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-5">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
              <Thermometer className="w-3.5 h-3.5 text-rose-500" />
              <span>Temperature</span>
            </div>
            <span className="text-2xl font-black text-slate-900">
              {isFahrenheit
                ? `${Math.round((weather.temperature * 9) / 5 + 32)}°F`
                : `${weather.temperature}°C`}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
              <Droplets className="w-3.5 h-3.5 text-blue-500" />
              <span>Humidity</span>
            </div>
            <span className="text-2xl font-black text-slate-900">{weather.humidity}%</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
              <Wind className="w-3.5 h-3.5 text-emerald-600" />
              <span>Wind Speed</span>
            </div>
            <span className="text-2xl font-black text-slate-900">
              {weather.wind_speed} <span className="text-xs font-semibold text-slate-500">km/h</span>
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              <span>Direction</span>
            </div>
            <span className="text-2xl font-black text-slate-900">{weather.wind_direction_deg}°</span>
          </div>
        </div>
      </div>

      {/* Meteorological commentary */}
      <div className="mt-4 p-3 rounded-2xl bg-slate-50 text-[11px] text-slate-600 leading-relaxed border border-slate-100">
        {weather.wind_speed < 8 ? (
          <p className="text-amber-800">
            ⚠️ Low atmospheric ventilation: Calm winds ({weather.wind_speed} km/h) allow vehicle soot and winter smog to linger near street height.
          </p>
        ) : (
          <p className="text-emerald-800">
            ✅ Moderate wind velocity ({weather.wind_speed} km/h) promotes horizontal air dispersion, thinning particulate density.
          </p>
        )}
      </div>
    </div>
  );
};
