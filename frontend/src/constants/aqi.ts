import { 
  ShieldCheck, 
  ShieldAlert, 
  AlertCircle,
  LucideIcon 
} from 'lucide-react';

export interface AQIBreakpoint {
  min: number;
  max: number;
  category: string;
  severity: 'good' | 'moderate' | 'unhealthy-sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous';
  color: string;
  badgeClass: string;
  borderClass: string;
  bgGlowClass: string;
  heroBgClass: string;
  textClass: string;
  icon: LucideIcon;
  healthImplication: string;
  generalGuidance: string;
}

export const US_EPA_AQI_BREAKPOINTS: readonly AQIBreakpoint[] = [
  {
    min: 0,
    max: 50,
    category: 'Good',
    severity: 'good',
    color: '#10b981',
    badgeClass: 'bg-emerald-500 text-white',
    borderClass: 'border-emerald-200',
    bgGlowClass: 'from-emerald-50 to-teal-50',
    heroBgClass: 'bg-emerald-600',
    textClass: 'text-emerald-700',
    icon: ShieldCheck,
    healthImplication: 'Air quality is satisfactory, and air pollution poses little or no risk.',
    generalGuidance: 'Ideal conditions for outdoor recreation, sports, and window ventilation.'
  },
  {
    min: 51,
    max: 100,
    category: 'Moderate',
    severity: 'moderate',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500 text-white',
    borderClass: 'border-amber-200',
    bgGlowClass: 'from-amber-50 to-orange-50',
    heroBgClass: 'bg-amber-600',
    textClass: 'text-amber-700',
    icon: ShieldAlert,
    healthImplication: 'Acceptable air quality; unusually sensitive individuals may experience slight irritation.',
    generalGuidance: 'Unusually sensitive individuals should consider reducing prolonged outdoor exertion.'
  },
  {
    min: 101,
    max: 150,
    category: 'Unhealthy for Sensitive Groups',
    severity: 'unhealthy-sensitive',
    color: '#f97316',
    badgeClass: 'bg-orange-500 text-white',
    borderClass: 'border-orange-200',
    bgGlowClass: 'from-orange-50 to-amber-50',
    heroBgClass: 'bg-orange-600',
    textClass: 'text-orange-700',
    icon: ShieldAlert,
    healthImplication: 'Children, seniors, pregnant women, and asthmatics are likely to be affected.',
    generalGuidance: 'Sensitive groups should limit prolonged outdoor exertion and keep rescue inhalers accessible.'
  },
  {
    min: 151,
    max: 200,
    category: 'Unhealthy',
    severity: 'unhealthy',
    color: '#ef4444',
    badgeClass: 'bg-red-500 text-white',
    borderClass: 'border-red-200',
    bgGlowClass: 'from-rose-50 to-red-50',
    heroBgClass: 'bg-red-600',
    textClass: 'text-red-700',
    icon: AlertCircle,
    healthImplication: 'Everyone may begin to experience health effects; sensitive members may suffer more serious effects.',
    generalGuidance: 'Active children and adults should avoid prolonged outdoor exertion; wear certified N95 masks.'
  },
  {
    min: 201,
    max: 300,
    category: 'Very Unhealthy',
    severity: 'very-unhealthy',
    color: '#8b5cf6',
    badgeClass: 'bg-purple-600 text-white',
    borderClass: 'border-purple-200',
    bgGlowClass: 'from-purple-50 to-indigo-50',
    heroBgClass: 'bg-purple-700',
    textClass: 'text-purple-700',
    icon: AlertCircle,
    healthImplication: 'Health alert: risk of serious health effects is increased for the entire population.',
    generalGuidance: 'Avoid all outdoor physical activity. Run HEPA air purifiers indoors and seal window gaps.'
  },
  {
    min: 301,
    max: 9999,
    category: 'Hazardous',
    severity: 'hazardous',
    color: '#881337',
    badgeClass: 'bg-rose-950 text-white',
    borderClass: 'border-rose-300',
    bgGlowClass: 'from-rose-100 to-rose-50',
    heroBgClass: 'bg-rose-950',
    textClass: 'text-rose-900',
    icon: AlertCircle,
    healthImplication: 'Emergency conditions: severe health impacts likely for the entire population upon exposure.',
    generalGuidance: 'Remain strictly indoors with high-efficiency air filtration. High-efficiency respirators mandatory if outdoors.'
  }
];

export function getAqiBreakpoint(aqi: number): AQIBreakpoint {
  const safeAqi = Math.max(0, Math.round(aqi));
  for (const bp of US_EPA_AQI_BREAKPOINTS) {
    if (safeAqi <= bp.max) {
      return bp;
    }
  }
  return US_EPA_AQI_BREAKPOINTS[US_EPA_AQI_BREAKPOINTS.length - 1];
}

export function getAqiTheme(aqi: number) {
  const bp = getAqiBreakpoint(aqi);
  return {
    badge: bp.badgeClass,
    border: bp.borderClass,
    bgGlow: bp.bgGlowClass,
    heroBg: bp.heroBgClass,
    text: bp.textClass,
    icon: bp.icon,
    category: bp.category,
    color: bp.color,
    healthImplication: bp.healthImplication,
    generalGuidance: bp.generalGuidance
  };
}

export interface PollutantBenchmark {
  name: string;
  fullName: string;
  unit: string;
  whoLimit: number;
  description: string;
  warningThreshold: number;
  dangerThreshold: number;
}

export const WHO_POLLUTANT_BENCHMARKS: Record<string, PollutantBenchmark> = {
  pm2_5: {
    name: 'PM2.5',
    fullName: 'Fine Particulate Matter (≤ 2.5 µm)',
    unit: 'µg/m³',
    whoLimit: 15.0,
    description: 'Penetrates deep into alveolar lung tissues and bloodstream capillaries.',
    warningThreshold: 35.0,
    dangerThreshold: 75.0
  },
  pm10: {
    name: 'PM10',
    fullName: 'Inhalable Particulate Matter (≤ 10 µm)',
    unit: 'µg/m³',
    whoLimit: 45.0,
    description: 'Coarse dust, construction debris, road dust, and pollen.',
    warningThreshold: 50.0,
    dangerThreshold: 150.0
  },
  no2: {
    name: 'NO2',
    fullName: 'Nitrogen Dioxide',
    unit: 'µg/m³',
    whoLimit: 25.0,
    description: 'Primary vehicular exhaust and gas flame combustion byproduct.',
    warningThreshold: 40.0,
    dangerThreshold: 80.0
  },
  o3: {
    name: 'O3',
    fullName: 'Surface Ozone',
    unit: 'µg/m³',
    whoLimit: 100.0,
    description: 'Secondary photochemical smog formed by sunlight reacting with NOx/VOCs.',
    warningThreshold: 70.0,
    dangerThreshold: 120.0
  },
  so2: {
    name: 'SO2',
    fullName: 'Sulphur Dioxide',
    unit: 'µg/m³',
    whoLimit: 40.0,
    description: 'Emissions from coal power generation, diesel fuel, and industrial furnaces.',
    warningThreshold: 20.0,
    dangerThreshold: 50.0
  },
  co: {
    name: 'CO',
    fullName: 'Carbon Monoxide',
    unit: 'µg/m³',
    whoLimit: 4000.0,
    description: 'Colorless toxic gas from incomplete engine and biomass combustion.',
    warningThreshold: 3000.0,
    dangerThreshold: 7000.0
  }
};

export function getPollutantDangerLevel(
  key: string,
  value: number
): 'good' | 'warning' | 'danger' {
  const benchmark = WHO_POLLUTANT_BENCHMARKS[key];
  if (!benchmark) return 'good';
  if (value > benchmark.dangerThreshold) return 'danger';
  if (value > benchmark.warningThreshold) return 'warning';
  return 'good';
}
