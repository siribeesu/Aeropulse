import React from 'react';
import {
  Wind,
  SlidersHorizontal,
  RefreshCw,
  Scale,
  Sparkles,
  Menu,
  User,
} from 'lucide-react';
import { AirQualityData, UserProfile } from '../types';
import { CitySearchDropdown } from './navbar/CitySearchDropdown';
import { NotificationsPopover } from './navbar/NotificationsPopover';

interface NavbarProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  loading: boolean;
  onRefresh: () => void;
  onSelectCity: (city: string, lat: number, lon: number) => void;
  onOpenOnboarding: () => void;
  onOpenSettings: () => void;
  onOpenCompare: () => void;
  onToggleMobileMenu: () => void;
  onNavigateToLanding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  airData,
  userProfile,
  loading,
  onRefresh,
  onSelectCity,
  onOpenOnboarding,
  onOpenSettings,
  onOpenCompare,
  onToggleMobileMenu,
  onNavigateToLanding,
}) => {
  const getAqiColor = (aqi: number) => {
    if (aqi <= 50) return 'bg-emerald-500 text-white';
    if (aqi <= 100) return 'bg-amber-500 text-white';
    if (aqi <= 150) return 'bg-orange-500 text-white';
    if (aqi <= 200) return 'bg-red-500 text-white';
    if (aqi <= 300) return 'bg-purple-600 text-white';
    return 'bg-rose-950 text-white';
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Left: Mobile hamburger & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-500"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div
              className="flex items-center gap-2 cursor-pointer focus-visible:outline-none"
              onClick={() => (onNavigateToLanding ? onNavigateToLanding() : window.scrollTo({ top: 0, behavior: 'smooth' }))}
              title="Return to Landing Page"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  if (onNavigateToLanding) {
                    onNavigateToLanding();
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }
              }}
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                <Wind className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                  AeroPulse
                  <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    GenAI
                  </span>
                </span>
                <p className="text-[10px] text-slate-600 font-medium hidden sm:block">Smart Clean-Air & Health Companion</p>
              </div>
            </div>
          </div>

          {/* Center: Search City Bar Module */}
          <CitySearchDropdown onSelectCity={onSelectCity} />

          {/* Right: Quick Location Pill & Actions */}
          <div className="flex items-center gap-2">
            {onNavigateToLanding && (
              <button
                onClick={onNavigateToLanding}
                title="Go to Landing Page"
                className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 flex items-center gap-1.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="hidden xl:inline">Home</span>
              </button>
            )}

            {/* Compare Cities Button */}
            <button
              onClick={onOpenCompare}
              title="Compare air quality between cities"
              className="p-2 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-xl transition border border-slate-200 flex items-center gap-1.5 text-xs font-medium focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Scale className="w-4 h-4 text-teal-600" />
              <span className="hidden md:inline">Compare</span>
            </button>

            {/* Current AQI Badge */}
            {airData && (
              <div
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs ${getAqiColor(
                  airData.pollutants.aqi_us
                )}`}
                title={`${airData.city}: ${airData.pollutants.aqi_category}`}
              >
                <span>{airData.city}:</span>
                <span className="text-sm font-extrabold">{airData.pollutants.aqi_us}</span>
                <span className="text-[10px] font-medium opacity-90">AQI</span>
              </div>
            )}

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={loading}
              title="Refresh live atmospheric data"
              aria-label="Refresh live atmospheric data"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
            </button>

            {/* Notification Bell with Badge */}
            <NotificationsPopover alerts={airData?.alerts || []} />

            {/* Quick Profile / Preferences Wizard */}
            <button
              onClick={onOpenOnboarding}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 hidden sm:flex items-center gap-1.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={`Configure profile for ${userProfile?.name || 'Resident'}`}
              aria-label="Open Personalization Wizard"
            >
              <User className="w-4 h-4 text-emerald-600" />
              <span className="hidden lg:inline">{userProfile?.name || 'Profile'}</span>
            </button>

            {/* Profile / Preferences Button */}
            <button
              onClick={onOpenSettings}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Settings & System Status"
              aria-label="Open Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
