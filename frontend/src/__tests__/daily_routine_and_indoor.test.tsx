import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CADRCalculatorCard } from '../components/indoor/CADRCalculatorCard';
import { RoutineDiurnalBlock } from '../components/planner/RoutineDiurnalBlock';
import { RoutineHabitProgressBar } from '../components/planner/RoutineHabitProgressBar';
import { Sun } from 'lucide-react';
import { AirQualityData } from '../types';

const mockAirData: AirQualityData = {
  city: 'Testville',
  latitude: 28.6,
  longitude: 77.2,
  pollutants: {
    aqi_us: 175,
    aqi_category: 'Poor / Unhealthy',
    pm2_5: 95.0,
    pm10: 160.0,
    o3: 35.0,
    no2: 25.0,
    so2: 12.0,
    co: 1.2,
    primary_pollutant: 'pm2_5',
    health_recommendation: 'Sensitive groups avoid outdoor exertion.',
  },
  weather: {
    temperature: 22,
    humidity: 65,
    wind_speed: 2.1,
    wind_direction_deg: 180,
    weather_condition: 'Hazy',
  },
  timestamp: '2026-11-29T12:00:00Z',
  alerts: [],
  hourly_trends: [],
  daily_trends: [],
  safe_window_today: {
    recommended_time: '13:00 - 15:00',
    expected_pm25: 45.0,
    expected_aqi: 110,
    is_advisable: false,
    advice: 'Operate indoor air cleaning systems.',
  },
  source: 'Open-Meteo European Atmospheric Monitoring Service',
};

describe('Modularized Planner & Indoor Air Components', () => {
  it('CADRCalculatorCard renders room presets and dynamic fan speed advisory', () => {
    const setRoomLength = vi.fn();
    const setRoomWidth = vi.fn();
    const setCeilingHeight = vi.fn();
    const setAch = vi.fn();

    render(
      <CADRCalculatorCard
        airData={mockAirData}
        roomLength={14}
        setRoomLength={setRoomLength}
        roomWidth={12}
        setRoomWidth={setRoomWidth}
        ceilingHeight={9}
        setCeilingHeight={setCeilingHeight}
        ach={4}
        setAch={setAch}
        cadrResult={{
          room_volume_cu_ft: 1512,
          ach_target: 4,
          recommended_cadr_cfm: 101,
          recommended_cadr_m3h: 172,
          guidance: 'Standard sizing for bedroom under high particulate load.',
        }}
      />
    );

    expect(screen.getByText(/Interactive HEPA Air Purifier CADR Sizing Calculator/i)).toBeInTheDocument();
    expect(screen.getByText(/172/)).toBeInTheDocument();
    expect(screen.getByText(/Turbo \/ Maximum \(24\/7\)/i)).toBeInTheDocument();

    const masterPresetBtn = screen.getByRole('button', { name: /Master Bedroom \(14×12 ft\)/i });
    fireEvent.click(masterPresetBtn);
    expect(setRoomLength).toHaveBeenCalledWith(14);
    expect(setRoomWidth).toHaveBeenCalledWith(12);
  });

  it('RoutineHabitProgressBar accurately renders completion count and percentage', () => {
    render(<RoutineHabitProgressBar completedCount={3} totalCount={4} />);

    expect(screen.getByText(/3 of 4 completed/i)).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('RoutineDiurnalBlock toggles habit completion on checkbox click', () => {
    const onToggle = vi.fn();

    render(
      <RoutineDiurnalBlock
        blockKey="morning"
        timeSlot="Morning (06:00 - 11:30)"
        icon={Sun}
        color="from-amber-500/10 to-orange-500/10 text-amber-700 border-amber-200"
        badgeBg="bg-amber-100 text-amber-900"
        plan={{
          title: 'Indoor Core Training',
          recommendation: 'Avoid outdoor cardio during early morning inversion peak.',
          outdoor_advisable: false,
          best_time: '07:30 - 08:30',
          protection_tier: 'High Protection',
          eco_tip: 'Keep home sealed and run HEPA filtration on medium speed.',
        }}
        isCurrent={true}
        isDone={false}
        onToggleComplete={onToggle}
      />
    );

    expect(screen.getByText(/Morning \(06:00 - 11:30\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Now/i)).toBeInTheDocument();
    expect(screen.getByText(/Indoor Core Training/i)).toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: /Mark as completed/i });
    fireEvent.click(toggleBtn);
    expect(onToggle).toHaveBeenCalledWith('morning');
  });
});
