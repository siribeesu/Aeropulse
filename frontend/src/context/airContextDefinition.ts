import { createContext } from 'react';
import { AirQualityData, UserProfile } from '../types';
import { NavTab } from '../components/Sidebar';

export interface AirContextType {
  currentTab: NavTab;
  setCurrentTab: (tab: NavTab) => void;
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loadAirQuality: (city: string, lat: number, lon: number) => Promise<void>;
  handleSelectCity: (cityName: string, lat: number, lon: number) => void;
  handleSaveProfile: (updated: Partial<UserProfile>) => Promise<void>;
  refreshCurrentCity: () => Promise<void>;
  assistantPrompt: string | undefined;
  setAssistantPrompt: (prompt: string | undefined) => void;
  openAssistantWithTopic: (topic: string) => void;
}

export const AirContext = createContext<AirContextType | undefined>(undefined);
