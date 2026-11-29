export interface Pollutants {
  pm2_5: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  aqi_us: number;
  aqi_category: string;
  primary_pollutant: string;
  health_recommendation: string;
}

export interface Weather {
  temperature: number;
  humidity: number;
  wind_speed: number;
  wind_direction_deg: number;
  weather_condition: string;
}

export interface HourlyTrend {
  time: string;
  aqi_us: number;
  pm2_5: number;
  pm10: number;
  safe_for_ventilation: boolean;
}

export interface DailyTrend {
  date: string;
  day_name: string;
  avg_aqi: number;
  category: string;
  max_pm2_5: number;
}

export interface SafeWindow {
  recommended_time: string;
  expected_pm25: number;
  expected_aqi: number;
  is_advisable: boolean;
  advice: string;
}

export interface AlertItem {
  id: string;
  type: 'danger' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
  action: string;
}

export interface AirQualityData {
  city: string;
  country?: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  pollutants: Pollutants;
  weather: Weather;
  hourly_trends: HourlyTrend[];
  daily_trends: DailyTrend[];
  safe_window_today: SafeWindow;
  alerts: AlertItem[];
  source: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  age_group: string;
  occupation: string;
  transport_mode: string;
  typical_outdoor_activity: string;
  household_type: string;
  budget_preference: string;
  vulnerable_members: string;
  main_concerns: string;
}

export interface StructuredExplanation {
  current_situation?: string;
  identified_risk?: string;
  recommended_action?: string;
  expected_benefit?: string;
  environmental_impact?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  structured_explanation?: StructuredExplanation;
  suggested_followups?: string[];
}

export interface RoutineItem {
  title: string;
  recommendation: string;
  outdoor_advisable: boolean;
  best_time: string;
  protection_tier: string;
  eco_tip: string;
}

export interface DailyRoutine {
  date: string;
  city: string;
  aqi: number;
  aqi_category: string;
  morning: RoutineItem;
  afternoon: RoutineItem;
  evening: RoutineItem;
  night: RoutineItem;
  personalized_notes: string[];
}

export interface IndoorSolution {
  id: string;
  category: 'Free' | 'Low-budget' | 'Advanced';
  title: string;
  action: string;
  benefit: string;
  limitation: string;
  cost_tier: string;
}

export interface IndoorPlant {
  name: string;
  image: string;
  scientific_fact: string;
  realistic_limitation: string;
  best_placement: string;
  care_level: string;
}

export interface SustainablePractice {
  id: string;
  category: string;
  title: string;
  description: string;
  impact_benefit: string;
  co2_avoided_kg_annual: number;
  fuel_saved_liters_annual: number;
  budget_level: string;
  difficulty: string;
}

export interface ImpactSummary {
  total_co2_avoided_kg: number;
  total_fuel_saved_liters: number;
  total_money_saved_usd: number;
  total_sustainable_km: number;
  personal_sustainability_score: number;
  trees_equivalent: number;
  weekly_chart: Array<{ day: string; co2_saved: number; distance: number }>;
  logs_count: number;
}

export interface ImpactLogItem {
  id: number;
  user_id: string;
  action_type: string;
  distance_km: number;
  baseline_mode: string;
  new_mode: string;
  co2_avoided_kg: number;
  fuel_saved_liters: number;
  money_saved: number;
  notes: string;
  date: string;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  target_metric: string;
  participants_count: number;
  co2_saved_kg: number;
  duration: string;
  icon: string;
  active: boolean;
}

export interface CommunityReport {
  id: number;
  user_id: string;
  city: string;
  location_name: string;
  latitude: number;
  longitude: number;
  incident_type: string;
  description: string;
  severity: string;
  privacy_level: string;
  image_url?: string;
  upvotes: number;
  status: string;
  created_at: string;
}

export interface CommunityArticle {
  id: string;
  title: string;
  category: string;
  read_time: string;
  summary: string;
  action_takeaway: string;
}

export interface CitySearchResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface CADRCalculationResult {
  room_volume_cu_ft: number;
  ach_target: number;
  recommended_cadr_cfm: number;
  recommended_cadr_m3h: number;
  guidance: string;
}

export interface LocationComparisonItem {
  city: string;
  latitude: number;
  longitude: number;
  aqi_us: number;
  aqi_category: string;
  pm2_5: number;
  temperature: number;
  primary_pollutant: string;
}

export interface ImpactCalculationResult {
  co2_avoided_kg_per_week: number;
  co2_avoided_kg_per_year: number;
  fuel_saved_liters_per_year: number;
  money_saved_per_year: number;
  distance_covered_sustainably_weekly: number;
  personal_sustainability_score: number;
  equivalent_trees_planted: number;
  emission_factors_used: Record<string, string>;
  distinction_note: string;
}
