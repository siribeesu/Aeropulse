import { useState, useEffect, useCallback } from 'react';
import { DailyRoutine, UserProfile } from '../types';
import { api } from '../api';

const COMPLETED_BLOCKS_KEY = 'aeropulse_completed_blocks';

export const useDailyRoutine = (
  city: string,
  latitude: number,
  longitude: number,
  userProfile: UserProfile | null
) => {
  const [routine, setRoutine] = useState<DailyRoutine | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(city));
  const [error, setError] = useState<string | null>(null);
  const [selectedOccupation, setSelectedOccupation] = useState<string>(
    userProfile?.occupation || 'Working Professional'
  );
  const [copiedRoutine, setCopiedRoutine] = useState<boolean>(false);
  const [completedBlocks, setCompletedBlocks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_BLOCKS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const fetchRoutine = useCallback(() => {
    if (!city) return;
    setLoading(true);
    setError(null);
    const profile = userProfile ? { ...userProfile, occupation: selectedOccupation } : null;
    api.generateDailyRoutine(city, latitude, longitude, profile)
      .then((data: DailyRoutine) => {
        setRoutine(data);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Failed to generate clean-air routine';
        setError(msg);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [city, latitude, longitude, selectedOccupation, userProfile]);

  useEffect(() => {
    let isMounted = true;
    if (!city) return;

    const profile = userProfile ? { ...userProfile, occupation: selectedOccupation } : null;
    api.generateDailyRoutine(city, latitude, longitude, profile)
      .then((data: DailyRoutine) => {
        if (isMounted) {
          setRoutine(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const msg = err instanceof Error ? err.message : 'Failed to generate clean-air routine';
          setError(msg);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [city, latitude, longitude, selectedOccupation, userProfile]);

  const toggleBlockCompleted = useCallback((blockKey: string) => {
    setCompletedBlocks((prev) => {
      const next = { ...prev, [blockKey]: !prev[blockKey] };
      try {
        localStorage.setItem(COMPLETED_BLOCKS_KEY, JSON.stringify(next));
      } catch (e) {
        console.error('Failed to persist completed block state', e);
      }
      return next;
    });
  }, []);

  const copyRoutineText = useCallback(() => {
    if (!routine) return;
    const text =
      `AeroPulse Daily Clean-Air Routine for ${routine.city} (${routine.aqi} AQI - ${routine.aqi_category})\n\n` +
      `🌅 Morning (${routine.morning.best_time}):\n${routine.morning.title}\n${routine.morning.recommendation}\nEco Tip: ${routine.morning.eco_tip}\n\n` +
      `☀️ Afternoon (${routine.afternoon.best_time}):\n${routine.afternoon.title}\n${routine.afternoon.recommendation}\nEco Tip: ${routine.afternoon.eco_tip}\n\n` +
      `🌆 Evening (${routine.evening.best_time}):\n${routine.evening.title}\n${routine.evening.recommendation}\nEco Tip: ${routine.evening.eco_tip}\n\n` +
      `🌙 Night (${routine.night.best_time}):\n${routine.night.title}\n${routine.night.recommendation}\nEco Tip: ${routine.night.eco_tip}\n\n` +
      `🌿 Guidance: ${routine.personalized_notes.join('; ') || 'Standard clean-air precautions'}`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedRoutine(true);
      setTimeout(() => setCopiedRoutine(false), 2500);
    });
  }, [routine]);

  return {
    routine,
    loading,
    error,
    selectedOccupation,
    setSelectedOccupation,
    completedBlocks,
    toggleBlockCompleted,
    copiedRoutine,
    copyRoutineText,
    refreshRoutine: fetchRoutine,
  };
};
