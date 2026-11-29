import React, { useState, useEffect } from 'react';
import { AirQualityData, UserProfile } from '../types';
import { api } from '../api';
import { AirContext } from './airContextDefinition';

export const AirProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<'landing' | 'dashboard' | 'planner' | 'assistant' | 'indoor' | 'sustainable' | 'impact' | 'community' | 'settings'>('landing');
  const [airData, setAirData] = useState<AirQualityData | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [assistantPrompt, setAssistantPrompt] = useState<string | undefined>(undefined);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadProfile = async () => {
    try {
      const profile = await api.getUserProfile();
      setUserProfile(profile);
      return profile;
    } catch (e) {
      console.warn('Could not load user profile, using defaults:', e);
      return null;
    }
  };

  const loadAirQuality = async (city: string, lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCurrentAirQuality(lat, lon, city);
      setAirData(data);
      showToast(`Updated conditions for ${city}`);
    } catch (err: any) {
      if (err.message === 'CANCELED') {
        return;
      }
      console.error('Failed to load air quality:', err);
      setError('Unable to connect to air quality sensors. Please check your network or try another city.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handlePreloadError = () => {
      console.warn('Vite asset preload error detected, refreshing page...');
      window.location.reload();
    };
    window.addEventListener('vite:preloadError', handlePreloadError);

    const init = async () => {
      const prof = await loadProfile();
      const city = prof?.city || 'New Delhi';
      const lat = prof?.latitude || 28.6139;
      const lon = prof?.longitude || 77.2090;
      await loadAirQuality(city, lat, lon);
    };
    init();

    return () => {
      window.removeEventListener('vite:preloadError', handlePreloadError);
    };
  }, []);

  const handleSelectCity = (cityName: string, lat: number, lon: number) => {
    loadAirQuality(cityName, lat, lon);
    if (userProfile) {
      api.saveUserProfile({ city: cityName, latitude: lat, longitude: lon });
      setUserProfile((prev) => (prev ? { ...prev, city: cityName, latitude: lat, longitude: lon } : null));
    }
  };

  const handleSaveProfile = async (updated: Partial<UserProfile>) => {
    try {
      const saved = await api.saveUserProfile(updated);
      setUserProfile(saved);
      showToast('Preferences saved successfully');
      if (updated.city && (!airData || airData.city !== updated.city)) {
        loadAirQuality(saved.city, saved.latitude, saved.longitude);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const refreshCurrentCity = async () => {
    if (airData) {
      await loadAirQuality(airData.city, airData.latitude, airData.longitude);
    }
  };

  const openAssistantWithTopic = (topic: string) => {
    setAssistantPrompt(topic);
    setCurrentTab('assistant');
  };

  return (
    <AirContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        airData,
        userProfile,
        loading,
        error,
        toastMessage,
        showToast,
        loadAirQuality,
        handleSelectCity,
        handleSaveProfile,
        refreshCurrentCity,
        assistantPrompt,
        setAssistantPrompt,
        openAssistantWithTopic,
      }}
    >
      {children}
    </AirContext.Provider>
  );
};
