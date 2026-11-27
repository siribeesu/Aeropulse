import axios from 'axios';
import {
  AirQualityData,
  UserProfile,
  ChatMessage,
  DailyRoutine,
  IndoorSolution,
  IndoorPlant,
  SustainablePractice,
  ImpactSummary,
  ImpactLogItem,
  CommunityChallenge,
  CommunityReport,
  CommunityArticle
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '/api';

export const api = {
  // Air Quality
  async getCurrentAirQuality(lat: number, lon: number, city: string): Promise<AirQualityData> {
    const res = await axios.get(`${API_BASE}/air-quality/current`, {
      params: { lat, lon, city }
    });
    return res.data;
  },

  async searchCities(q: string) {
    const res = await axios.get(`${API_BASE}/air-quality/search`, {
      params: { q }
    });
    return res.data.results;
  },

  async compareLocations(cities: Array<{ name: string; latitude: number; longitude: number }>) {
    const res = await axios.post(`${API_BASE}/air-quality/compare`, {
      cities
    });
    return res.data.comparisons;
  },

  // AI Assistant Chat
  async sendChatMessage(
    message: string,
    history: ChatMessage[],
    aqiContext: AirQualityData | null,
    userProfile: UserProfile | null
  ) {
    const res = await axios.post(`${API_BASE}/chat/message`, {
      message,
      conversation_history: history,
      aqi_context: aqiContext,
      user_profile: userProfile
    });
    return res.data;
  },

  // Daily Routine
  async generateDailyRoutine(
    city: string,
    latitude: number,
    longitude: number,
    userProfile: UserProfile | null
  ): Promise<DailyRoutine> {
    const res = await axios.post(`${API_BASE}/routine/generate`, {
      city,
      latitude,
      longitude,
      user_profile: userProfile
    });
    return res.data;
  },

  // Indoor Solutions & Calculator
  async getIndoorSolutions(): Promise<IndoorSolution[]> {
    const res = await axios.get(`${API_BASE}/indoor/solutions`);
    return res.data.solutions;
  },

  async getIndoorPlants(): Promise<{ plants: IndoorPlant[]; scientific_summary: string }> {
    const res = await axios.get(`${API_BASE}/indoor/plants`);
    return res.data;
  },

  async calculatePurifierCADR(roomLengthFt: number, roomWidthFt: number, ceilingHeightFt: number = 8, desiredAch: number = 4) {
    const res = await axios.post(`${API_BASE}/indoor/purifier-cadr-calculator`, {
      room_length_ft: roomLengthFt,
      room_width_ft: roomWidthFt,
      ceiling_height_ft: ceilingHeightFt,
      desired_ach: desiredAch
    });
    return res.data;
  },

  // Sustainable Living
  async getSustainablePractices(category?: string, budget?: string): Promise<SustainablePractice[]> {
    const res = await axios.get(`${API_BASE}/sustainable/recommendations`, {
      params: { category: category || 'All', budget: budget || 'All' }
    });
    return res.data.practices;
  },

  // Impact Tracker & Calculator
  async calculateImpact(params: {
    action_type: string;
    distance_km: number;
    trips_per_week?: number;
    baseline_mode?: string;
    new_mode?: string;
    electricity_kwh_reduced_monthly?: number;
  }) {
    const res = await axios.post(`${API_BASE}/impact/calculate`, params);
    return res.data;
  },

  async getImpactSummary(): Promise<ImpactSummary> {
    const res = await axios.get(`${API_BASE}/impact/summary`);
    return res.data;
  },

  async getImpactLogs(): Promise<ImpactLogItem[]> {
    const res = await axios.get(`${API_BASE}/impact/logs`);
    return res.data.logs;
  },

  async logImpactAction(data: {
    action_type: string;
    distance_km: number;
    baseline_mode: string;
    new_mode: string;
    notes?: string;
  }) {
    const res = await axios.post(`${API_BASE}/impact/logs`, data);
    return res.data;
  },

  // Community
  async getCommunityChallenges(): Promise<CommunityChallenge[]> {
    const res = await axios.get(`${API_BASE}/community/challenges`);
    return res.data.challenges;
  },

  async joinChallenge(id: string) {
    const res = await axios.post(`${API_BASE}/community/challenges/${id}/join`);
    return res.data;
  },

  async getCommunityAchievements() {
    const res = await axios.get(`${API_BASE}/community/achievements`);
    return res.data;
  },

  async getCommunityReports(): Promise<CommunityReport[]> {
    const res = await axios.get(`${API_BASE}/community/reports`);
    return res.data.reports;
  },

  async createCommunityReport(data: {
    city: string;
    location_name: string;
    latitude: number;
    longitude: number;
    incident_type: string;
    description: string;
    severity: string;
    privacy_level: string;
    image_url?: string;
  }) {
    const res = await axios.post(`${API_BASE}/community/reports`, data);
    return res.data;
  },

  async upvoteCommunityReport(id: number) {
    const res = await axios.post(`${API_BASE}/community/reports/${id}/upvote`);
    return res.data;
  },

  async getArticles(): Promise<CommunityArticle[]> {
    const res = await axios.get(`${API_BASE}/community/articles`);
    return res.data.articles;
  },

  // User Profile
  async getUserProfile(): Promise<UserProfile> {
    const res = await axios.get(`${API_BASE}/user/profile`);
    return res.data;
  },

  async saveUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const res = await axios.put(`${API_BASE}/user/profile`, profile);
    return res.data;
  }
};
