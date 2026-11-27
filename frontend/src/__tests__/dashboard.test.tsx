import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DashboardView } from '../views/DashboardView';
import { AirQualityData } from '../types';

describe('DashboardView Component', () => {
  const mockAirData: AirQualityData = {
    city: 'New Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.2090,
    timestamp: '2026-11-27T12:00:00Z',
    pollutants: {
      aqi_us: 175,
      aqi_category: 'Poor / Unhealthy',
      pm2_5: 92.4,
      pm10: 155.0,
      no2: 44.0,
      so2: 18.0,
      co: 520.0,
      o3: 32.0,
      primary_pollutant: 'PM2.5',
      health_recommendation: 'Wear an N95 respirator outdoors.'
    },
    weather: {
      temperature: 20.0,
      humidity: 62.0,
      wind_speed: 5.0,
      wind_direction_deg: 210.0,
      weather_condition: 'Haze / Smog'
    },
    hourly_trends: [
      { time: '12:00', aqi_us: 175, pm2_5: 92.4, pm10: 155.0, safe_for_ventilation: false },
      { time: '13:00', aqi_us: 160, pm2_5: 80.0, pm10: 130.0, safe_for_ventilation: false }
    ],
    daily_trends: [
      { date: '2026-11-27', day_name: 'Today', avg_aqi: 175, category: 'Poor', max_pm2_5: 98.0 }
    ],
    safe_window_today: {
      recommended_time: '14:00 - 15:30',
      expected_pm25: 65.0,
      expected_aqi: 145,
      is_advisable: false,
      advice: 'Keep windows closed.'
    },
    alerts: [
      {
        id: 'alt-1',
        type: 'danger',
        title: 'Severe Particulate Smog',
        message: 'PM2.5 levels exceed WHO 24-hr threshold by 6x.',
        action: 'Wear N95 masks.'
      }
    ],
    source: 'Open-Meteo Atmospheric Telemetry'
  };

  const mockUserProfile = {
    name: 'Sarah',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    age_group: '26-40',
    occupation: 'Software Engineer',
    transport_mode: 'Metro / Train',
    typical_outdoor_activity: 'Walking',
    household_type: 'Apartment',
    budget_preference: 'Moderate',
    vulnerable_members: 'none',
    main_concerns: 'Smog'
  };

  it('renders city title, pollutant metric, and personalization label', () => {
    const handleNavAssistant = vi.fn();
    const handleNavTab = vi.fn();
    const handleSelectCity = vi.fn();

    render(
      <DashboardView
        airData={mockAirData}
        userProfile={mockUserProfile}
        onNavigateToAssistant={handleNavAssistant}
        onNavigateToTab={handleNavTab}
        onSelectCity={handleSelectCity}
      />
    );

    expect(screen.getByText(/New Delhi Air Quality/i)).toBeInTheDocument();
    expect(screen.getAllByText('175').length).toBeGreaterThan(0);
    expect(screen.getByText(/Poor \/ Unhealthy/i)).toBeInTheDocument();
    expect(screen.getByText(/Sarah/i)).toBeInTheDocument();
  });

  it('toggles temperature between Celsius and Fahrenheit', () => {
    const handleNavAssistant = vi.fn();
    const handleNavTab = vi.fn();
    const handleSelectCity = vi.fn();

    render(
      <DashboardView
        airData={mockAirData}
        userProfile={mockUserProfile}
        onNavigateToAssistant={handleNavAssistant}
        onNavigateToTab={handleNavTab}
        onSelectCity={handleSelectCity}
      />
    );

    const toggleBtn = screen.getByTitle(/Toggle Temperature Unit/i);
    expect(toggleBtn).toHaveTextContent(/°C/i);

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveTextContent(/°F/i);
  });

  it('contains accessible screen-reader table alternative for 24-hour chart', () => {
    render(
      <DashboardView
        airData={mockAirData}
        userProfile={mockUserProfile}
        onNavigateToAssistant={vi.fn()}
        onNavigateToTab={vi.fn()}
        onSelectCity={vi.fn()}
      />
    );

    expect(screen.getByText(/24-Hour Air Quality Data Summary/i)).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});
