import axios, { AxiosInstance } from 'axios';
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
  CommunityArticle,
  CitySearchResult,
  CADRCalculationResult,
  ImpactCalculationResult
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '/api';

// Manage user session isolation token across requests
const getOrCreateSessionId = (): string => {
  try {
    let sid = localStorage.getItem('aeropulse_session_id');
    if (!sid || sid.length < 8) {
      sid = 'usr_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
      localStorage.setItem('aeropulse_session_id', sid);
    }
    return sid;
  } catch {
    return 'anonymous_session';
  }
};

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach user session token to every request for multi-tenant data privacy
apiClient.interceptors.request.use((config) => {
  const sessionId = getOrCreateSessionId();
  config.headers['X-Session-ID'] = sessionId;
  return config;
});

// Update session token if rotated by server
apiClient.interceptors.response.use((response) => {
  const serverSession = response.headers['x-session-id'];
  if (serverSession) {
    try {
      localStorage.setItem('aeropulse_session_id', serverSession);
    } catch {}
  }
  return response;
});

// Abort controller reference for preventing out-of-order race conditions on rapid city switching
let currentAirQualityAbortController: AbortController | null = null;

export const api = {
  // Air Quality
  async getCurrentAirQuality(lat: number, lon: number, city: string): Promise<AirQualityData> {
    if (currentAirQualityAbortController) {
      currentAirQualityAbortController.abort();
    }
    currentAirQualityAbortController = new AbortController();

    try {
      const res = await apiClient.get('/air-quality/current', {
        params: { lat, lon, city },
        signal: currentAirQualityAbortController.signal
      });
      return res.data;
    } catch (err: any) {
      if (axios.isCancel(err) || err.name === 'CanceledError') {
        throw new Error('CANCELED');
      }
      throw err;
    }
  },

  async searchCities(q: string): Promise<CitySearchResult[]> {
    const res = await apiClient.get('/air-quality/search', {
      params: { q }
    });
    return res.data.results;
  },

  async compareLocations(
    cities: Array<{ name: string; latitude: number; longitude: number }>
  ): Promise<AirQualityData[]> {
    const res = await apiClient.post('/air-quality/compare', {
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
    const res = await apiClient.post('/chat/message', {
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
    const res = await apiClient.post('/routine/generate', {
      city,
      latitude,
      longitude,
      user_profile: userProfile
    });
    return res.data;
  },

  // Indoor Solutions & Calculator
  async getIndoorSolutions(): Promise<IndoorSolution[]> {
    const res = await apiClient.get('/indoor/solutions');
    return res.data.solutions;
  },

  async getIndoorPlants(): Promise<{ plants: IndoorPlant[]; scientific_summary: string }> {
    const res = await apiClient.get('/indoor/plants');
    return res.data;
  },

  async calculatePurifierCADR(
    roomLengthFt: number,
    roomWidthFt: number,
    ceilingHeightFt: number = 8,
    desiredAch: number = 4
  ): Promise<CADRCalculationResult> {
    const res = await apiClient.post('/indoor/purifier-cadr-calculator', {
      room_length_ft: roomLengthFt,
      room_width_ft: roomWidthFt,
      ceiling_height_ft: ceilingHeightFt,
      desired_ach: desiredAch
    });
    return res.data;
  },

  // Sustainable Living
  async getSustainablePractices(category?: string, budget?: string): Promise<SustainablePractice[]> {
    const res = await apiClient.get('/sustainable/recommendations', {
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
  }): Promise<ImpactCalculationResult> {
    const res = await apiClient.post('/impact/calculate', params);
    return res.data;
  },

  async getImpactSummary(): Promise<ImpactSummary> {
    const res = await apiClient.get('/impact/summary');
    return res.data;
  },

  async getImpactLogs(): Promise<ImpactLogItem[]> {
    const res = await apiClient.get('/impact/logs');
    return res.data.logs;
  },

  async logImpactAction(data: {
    action_type: string;
    distance_km: number;
    baseline_mode: string;
    new_mode: string;
    notes?: string;
  }) {
    const res = await apiClient.post('/impact/logs', data);
    return res.data;
  },

  // Community
  async getCommunityChallenges(): Promise<CommunityChallenge[]> {
    const res = await apiClient.get('/community/challenges');
    return res.data.challenges;
  },

  async joinChallenge(id: string) {
    const res = await apiClient.post(`/community/challenges/${id}/join`);
    return res.data;
  },

  async getCommunityAchievements() {
    const res = await apiClient.get('/community/achievements');
    return res.data;
  },

  async getCommunityReports(): Promise<CommunityReport[]> {
    const res = await apiClient.get('/community/reports');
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
    const res = await apiClient.post('/community/reports', data);
    return res.data;
  },

  async upvoteCommunityReport(id: number) {
    const res = await apiClient.post(`/community/reports/${id}/upvote`);
    return res.data;
  },

  async getArticles(): Promise<CommunityArticle[]> {
    const res = await apiClient.get('/community/articles');
    return res.data.articles;
  },

  // User Profile
  async getUserProfile(): Promise<UserProfile> {
    const res = await apiClient.get('/user/profile');
    return res.data;
  },

  async saveUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const res = await apiClient.put('/user/profile', profile);
    return res.data;
  }
};
