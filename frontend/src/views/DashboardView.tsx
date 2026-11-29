import React, { useState } from 'react';
import { 
  Sparkles, 
  Activity,
  Copy,
  Check,
  CloudFog
} from 'lucide-react';
import { HourlyTrendChart } from '../components/dashboard/HourlyTrendChart';
import { AQIHeroCard } from '../components/dashboard/AQIHeroCard';
import { AtmosphericConditionsCard } from '../components/dashboard/AtmosphericConditionsCard';
import { SafeWindowCard } from '../components/dashboard/SafeWindowCard';
import { PollutantBreakdownGrid } from '../components/dashboard/PollutantBreakdownGrid';
import { DailyForecastList } from '../components/dashboard/DailyForecastList';
import { WinterSmogGuideModal } from '../components/WinterSmogGuideModal';
import { AirQualityData, UserProfile } from '../types';

interface DashboardViewProps {
  airData: AirQualityData;
  userProfile: UserProfile | null;
  onNavigateToAssistant: (initialPrompt?: string) => void;
  onNavigateToTab: (tab: any) => void;
  onSelectCity?: (city: string, lat: number, lon: number) => void;
}

const PRESET_METROS = [
  { name: 'New Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { name: 'London', lat: 51.5074, lon: -0.1278 },
  { name: 'New York', lat: 40.7128, lon: -74.0060 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Lahore', lat: 31.5497, lon: 74.3436 },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 }
] as const;

export const DashboardView: React.FC<DashboardViewProps> = ({
  airData,
  userProfile,
  onNavigateToAssistant,
  onNavigateToTab,
  onSelectCity
}) => {
  const [isFahrenheit, setIsFahrenheit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showSmogGuide, setShowSmogGuide] = useState(false);

  const { pollutants, weather, hourly_trends, daily_trends, safe_window_today } = airData;

  const handleCopySummary = () => {
    const text = `${airData.city} Air Quality: ${pollutants.aqi_us} AQI (${pollutants.aqi_category}) | PM2.5: ${pollutants.pm2_5} µg/m³ | Temp: ${weather.temperature}°C. Sourced from AeroPulse.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* 1. Welcome & Location Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              Live Atmospheric Monitor
            </span>
            <span className="text-xs text-slate-600 font-medium">Updated just now</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {airData.city} Air Quality
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Personalized protection for{' '}
            <strong className="text-slate-800">{userProfile?.name || 'Resident'}</strong> (
            {userProfile?.occupation || 'Working Professional'})
          </p>
        </div>

        {/* Quick Action Plan & Utilities */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
          <button
            onClick={() => setIsFahrenheit(!isFahrenheit)}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition border border-slate-200"
            title="Toggle Temperature Unit"
          >
            {isFahrenheit ? '°F (Fahrenheit)' : '°C (Celsius)'}
          </button>

          <button
            onClick={handleCopySummary}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition border border-slate-200 flex items-center gap-1.5"
            title="Copy Air Quality Summary to Clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied!' : 'Share Status'}</span>
          </button>

          <button
            onClick={() => setShowSmogGuide(true)}
            className="px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold rounded-2xl border border-teal-200/80 flex items-center gap-1.5 transition shadow-2xs"
            title="Open Winter Smog & Thermal Inversion Guide"
          >
            <CloudFog className="w-4 h-4 text-teal-600" />
            <span>Winter Smog Guide</span>
          </button>

          <button
            onClick={() =>
              onNavigateToAssistant(
                `What precautions should I take in ${airData.city} right now with ${pollutants.aqi_us} AQI?`
              )
            }
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-2xl shadow-md shadow-emerald-600/20 flex items-center gap-2 transition"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>Generate Today's Action Plan</span>
          </button>
        </div>
      </div>

      {/* Quick City Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider shrink-0">
          Metros:
        </span>
        {PRESET_METROS.map((metro) => (
          <button
            key={metro.name}
            onClick={() => onSelectCity?.(metro.name, metro.lat, metro.lon)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition shrink-0 border ${
              airData.city.toLowerCase() === metro.name.toLowerCase()
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {metro.name}
          </button>
        ))}
      </div>

      {/* 2. Main Hero Grid: Current AQI & Weather Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AQIHeroCard airData={airData} />
        <AtmosphericConditionsCard weather={weather} isFahrenheit={isFahrenheit} />
      </div>

      {/* 3. Safe Window & Hourly AQI Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 24-Hour Interactive Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                24-Hour Pollution & Ventilation Trend
              </h3>
              <p className="text-xs text-slate-600">
                Hourly US AQI trajectory & safe thresholds for window ventilation
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-full bg-emerald-500" /> Safe (&lt;100)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-full bg-red-500" /> Poor (&gt;150)
              </span>
            </div>
          </div>

          <HourlyTrendChart hourlyTrends={hourly_trends} />
        </div>

        {/* Dynamic Safe Window & Routine Quick Callout */}
        <SafeWindowCard safeWindow={safe_window_today} onNavigateToTab={onNavigateToTab} />
      </div>

      {/* 4. Detailed Pollutants Breakdown with WHO Benchmarks */}
      <PollutantBreakdownGrid pollutants={pollutants} />

      {/* 5. 7-Day Air Quality Forecast */}
      <DailyForecastList dailyTrends={daily_trends} />

      {/* Winter Smog & Thermal Inversion Guide Modal */}
      <WinterSmogGuideModal
        isOpen={showSmogGuide}
        onClose={() => setShowSmogGuide(false)}
        onAskAIAboutSmog={() =>
          onNavigateToAssistant(
            `How can I protect my family from severe winter smog and thermal inversion in ${airData.city} today?`
          )
        }
      />
    </div>
  );
};
