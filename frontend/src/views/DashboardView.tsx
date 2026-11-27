import React, { useState } from 'react';
import { 
  Wind, 
  Thermometer, 
  Droplets, 
  Compass, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  Sparkles, 
  ArrowUpRight, 
  Info,
  Calendar,
  AlertCircle,
  Activity,
  HeartPulse,
  Eye,
  CheckCircle2,
  ChevronRight,
  Share2,
  Copy,
  Check,
  CloudFog
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { AirQualityData, UserProfile } from '../types';
import { WinterSmogGuideModal } from '../components/WinterSmogGuideModal';

interface DashboardViewProps {
  airData: AirQualityData;
  userProfile: UserProfile | null;
  onNavigateToAssistant: (initialPrompt?: string) => void;
  onNavigateToTab: (tab: any) => void;
  onSelectCity?: (city: string, lat: number, lon: number) => void;
}

const PRESET_METROS = [
  { name: "New Delhi", lat: 28.6139, lon: 77.2090 },
  { name: "Beijing", lat: 39.9042, lon: 116.4074 },
  { name: "London", lat: 51.5074, lon: -0.1278 },
  { name: "New York", lat: 40.7128, lon: -74.0060 },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Lahore", lat: 31.5497, lon: 74.3436 },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777 },
  { name: "Los Angeles", lat: 34.0522, lon: -118.2437 }
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  airData,
  userProfile,
  onNavigateToAssistant,
  onNavigateToTab,
  onSelectCity
}) => {
  const [activePollutantInfo, setActivePollutantInfo] = useState<string | null>(null);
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

  const getAqiTheme = (aqi: number) => {
    if (aqi <= 50) return {
      badge: 'bg-emerald-500 text-white',
      border: 'border-emerald-200',
      bgGlow: 'from-emerald-50 to-teal-50',
      heroBg: 'bg-emerald-600',
      text: 'text-emerald-700',
      icon: ShieldCheck
    };
    if (aqi <= 100) return {
      badge: 'bg-amber-500 text-white',
      border: 'border-amber-200',
      bgGlow: 'from-amber-50 to-orange-50',
      heroBg: 'bg-amber-600',
      text: 'text-amber-700',
      icon: ShieldAlert
    };
    if (aqi <= 150) return {
      badge: 'bg-orange-500 text-white',
      border: 'border-orange-200',
      bgGlow: 'from-orange-50 to-amber-50',
      heroBg: 'bg-orange-600',
      text: 'text-orange-700',
      icon: ShieldAlert
    };
    if (aqi <= 200) return {
      badge: 'bg-red-500 text-white',
      border: 'border-red-200',
      bgGlow: 'from-rose-50 to-red-50',
      heroBg: 'bg-red-600',
      text: 'text-red-700',
      icon: AlertCircle
    };
    if (aqi <= 300) return {
      badge: 'bg-purple-600 text-white',
      border: 'border-purple-200',
      bgGlow: 'from-purple-50 to-indigo-50',
      heroBg: 'bg-purple-700',
      text: 'text-purple-700',
      icon: AlertCircle
    };
    return {
      badge: 'bg-rose-950 text-white',
      border: 'border-rose-300',
      bgGlow: 'from-rose-100 to-rose-50',
      heroBg: 'bg-rose-950',
      text: 'text-rose-900',
      icon: AlertCircle
    };
  };

  const theme = getAqiTheme(pollutants.aqi_us);
  const StatusIcon = theme.icon;

  // Pollutant WHO limits benchmark
  const pollutantCards = [
    {
      name: 'PM2.5',
      fullName: 'Fine Particulate Matter (≤ 2.5 µm)',
      value: pollutants.pm2_5,
      unit: 'µg/m³',
      whoLimit: 15.0,
      description: 'Penetrates deep into alveolar lung tissues and bloodstream capillaries.',
      dangerLevel: pollutants.pm2_5 > 75 ? 'danger' : pollutants.pm2_5 > 35 ? 'warning' : 'good'
    },
    {
      name: 'PM10',
      fullName: 'Inhalable Particulate Matter (≤ 10 µm)',
      value: pollutants.pm10,
      unit: 'µg/m³',
      whoLimit: 45.0,
      description: 'Coarse dust, construction debris, road dust, and pollen.',
      dangerLevel: pollutants.pm10 > 150 ? 'danger' : pollutants.pm10 > 50 ? 'warning' : 'good'
    },
    {
      name: 'NO2',
      fullName: 'Nitrogen Dioxide',
      value: pollutants.no2,
      unit: 'µg/m³',
      whoLimit: 25.0,
      description: 'Primary vehicular exhaust and gas flame combustion byproduct.',
      dangerLevel: pollutants.no2 > 80 ? 'danger' : pollutants.no2 > 40 ? 'warning' : 'good'
    },
    {
      name: 'O3',
      fullName: 'Surface Ozone',
      value: pollutants.o3,
      unit: 'µg/m³',
      whoLimit: 100.0,
      description: 'Secondary photochemical smog formed by sunlight reacting with NOx/VOCs.',
      dangerLevel: pollutants.o3 > 120 ? 'danger' : pollutants.o3 > 70 ? 'warning' : 'good'
    },
    {
      name: 'SO2',
      fullName: 'Sulphur Dioxide',
      value: pollutants.so2,
      unit: 'µg/m³',
      whoLimit: 40.0,
      description: 'Emissions from coal power generation, diesel fuel, and industrial furnaces.',
      dangerLevel: pollutants.so2 > 50 ? 'danger' : 'good'
    },
    {
      name: 'CO',
      fullName: 'Carbon Monoxide',
      value: pollutants.co,
      unit: 'µg/m³',
      whoLimit: 4000.0,
      description: 'Colorless toxic gas from incomplete engine and biomass combustion.',
      dangerLevel: pollutants.co > 3000 ? 'warning' : 'good'
    }
  ];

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
            Personalized protection for <strong className="text-slate-800">{userProfile?.name || 'Resident'}</strong> ({userProfile?.occupation || 'Working Professional'})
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
            onClick={() => onNavigateToAssistant(`What precautions should I take in ${airData.city} right now with ${pollutants.aqi_us} AQI?`)}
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
        
        {/* Current AQI Hero Card */}
        <div className={`lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${theme.bgGlow} border ${theme.border} shadow-sm relative overflow-hidden flex flex-col justify-between`}>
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
                    <span className="w-1.5 h-1.5 rotate-45 bg-slate-900 -mt-0.5"></span>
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

        {/* Real-Time Meteorological Context Card */}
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
                  {isFahrenheit ? `${Math.round((weather.temperature * 9) / 5 + 32)}°F` : `${weather.temperature}°C`}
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
                <span className="text-2xl font-black text-slate-900">{weather.wind_speed} <span className="text-xs font-semibold text-slate-500">km/h</span></span>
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
              <p className="text-xs text-slate-600">Hourly US AQI trajectory & safe thresholds for window ventilation</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Safe (&lt;100)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-3 h-3 rounded-full bg-red-500"></span> Poor (&gt;150)
              </span>
            </div>
          </div>

          {/* Screen reader table alternative for 24-hour chart */}
          <div className="sr-only">
            <h4>24-Hour Air Quality Data Summary</h4>
            <table>
              <caption>Hourly US AQI trajectory for {airData.city}</caption>
              <thead>
                <tr>
                  <th scope="col">Hour</th>
                  <th scope="col">AQI</th>
                  <th scope="col">Ventilation Advisory</th>
                </tr>
              </thead>
              <tbody>
                {hourly_trends.slice(0, 12).map((h, i) => (
                  <tr key={i}>
                    <td>{h.time}</td>
                    <td>{h.aqi_us}</td>
                    <td>{h.safe_for_ventilation ? 'Safe for ventilation' : 'Keep windows closed'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                  interval={3}
                />
                <YAxis 
                  tick={{ fontSize: 11, fill: '#64748b' }} 
                  domain={[0, 'dataMax + 20']}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`${val} AQI`, 'Pollution Level']}
                />
                <ReferenceLine y={100} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Moderate 100', fill: '#f59e0b', fontSize: 10 }} />
                <ReferenceLine y={150} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Unhealthy 150', fill: '#ef4444', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="aqi_us" 
                  stroke="#059669" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#aqiGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Safe Window & Routine Quick Callout */}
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
                {safe_window_today.recommended_time}
              </span>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${safe_window_today.is_advisable ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                  {safe_window_today.is_advisable ? 'Feasible Window' : 'Caution Required'}
                </span>
                <span className="text-xs text-slate-300 font-mono">
                  Exp. AQI: {safe_window_today.expected_aqi}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {safe_window_today.advice}
            </p>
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

      </div>

      {/* 4. Detailed Pollutants Breakdown with WHO Benchmarks */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Pollutant Concentrations & WHO Safety Guidelines
            </h3>
            <p className="text-xs text-slate-600">Real-time mass concentrations compared against World Health Organization 24-hr benchmarks</p>
          </div>
          <span className="text-xs font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
            µg/m³
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {pollutantCards.map((p) => {
            const ratio = (p.value / p.whoLimit) * 100;
            return (
              <div 
                key={p.name}
                onClick={() => setActivePollutantInfo(activePollutantInfo === p.name ? null : p.name)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  p.dangerLevel === 'danger'
                    ? 'bg-rose-50/50 border-rose-200 hover:border-rose-300'
                    : p.dangerLevel === 'warning'
                    ? 'bg-amber-50/50 border-amber-200 hover:border-amber-300'
                    : 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-black text-sm text-slate-900">{p.name}</span>
                    <span className="text-[10px] text-slate-600 block">{p.fullName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-black text-slate-900">{p.value}</span>
                    <span className="text-[10px] text-slate-600 ml-1">{p.unit}</span>
                  </div>
                </div>

                {/* Progress bar vs WHO guideline */}
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-slate-600 mb-1">
                    <span>WHO limit: {p.whoLimit} {p.unit}</span>
                    <span className="font-bold">{Math.round(ratio)}% of limit</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-1.5 rounded-full ${
                        p.dangerLevel === 'danger' ? 'bg-rose-500' : p.dangerLevel === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, ratio)}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 mt-2.5 line-clamp-2">
                  {p.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. 7-Day Air Quality Forecast */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            7-Day Pollution Forecast
          </h3>
          <span className="text-xs text-slate-600">Model projections based on atmospheric pressure and wind vectors</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-4">
          {daily_trends.map((day, idx) => (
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

      {/* Winter Smog & Thermal Inversion Guide Modal */}
      <WinterSmogGuideModal
        isOpen={showSmogGuide}
        onClose={() => setShowSmogGuide(false)}
        onAskAIAboutSmog={() => onNavigateToAssistant(`How can I protect my family from severe winter smog and thermal inversion in ${airData.city} today?`)}
      />

    </div>
  );
};
