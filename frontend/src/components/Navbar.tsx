import React, { useState, useEffect, useRef } from 'react';
import { 
  Wind, 
  MapPin, 
  Search, 
  Crosshair, 
  Bell, 
  SlidersHorizontal, 
  RefreshCw, 
  Scale, 
  Sparkles,
  Menu,
  AlertTriangle,
  User
} from 'lucide-react';
import { AirQualityData, UserProfile } from '../types';
import { api } from '../api';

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
  onNavigateToLanding
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [geoLocating, setGeoLocating] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search cities debounced
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await api.searchCities(searchQuery);
        setSearchResults(results || []);
        setShowDropdown(true);
      } catch (err) {
        console.error("City search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLocating(false);
        onSelectCity("Current Location", pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGeoLocating(false);
        console.warn("Geolocation denied or unavailable:", err.message);
        alert("Location access was denied or timed out. You can manually search for your city!");
      },
      { timeout: 10000 }
    );
  };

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
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => onNavigateToLanding ? onNavigateToLanding() : window.scrollTo({ top: 0, behavior: 'smooth' })}
              title="Return to Landing Page"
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

          {/* Center: Search City Bar */}
          <div className="flex-1 max-w-xl relative" ref={searchRef}>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input
                type="text"
                aria-label="Search city or location"
                placeholder="Search any city or location (e.g. Delhi, London, NYC)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.length < 2) setSearchResults([]);
                }}
                onFocus={() => {
                  if (searchResults.length > 0) setShowDropdown(true);
                }}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-100/90 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all text-slate-800 placeholder-slate-600"
              />
              {isSearching && (
                <RefreshCw className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 animate-spin" />
              )}
            </div>

            {/* Dropdown Results */}
            {showDropdown && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto">
                <div className="px-3 py-1.5 bg-slate-50 text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
                  Select Location
                </div>
                {searchResults.map((city, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onSelectCity(city.name, city.latitude, city.longitude);
                      setShowDropdown(false);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50/80 transition-colors flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <div>
                        <span className="font-semibold text-slate-800">{city.name}</span>
                        {city.admin1 && <span className="text-slate-600 ml-1">({city.admin1})</span>}
                        {city.country && <span className="text-slate-600 text-[11px] block">{city.country}</span>}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                      {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Quick Location Pill & Actions */}
          <div className="flex items-center gap-2">
            
            {onNavigateToLanding && (
              <button
                onClick={onNavigateToLanding}
                title="Go to Landing Page"
                className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 flex items-center gap-1.5 text-xs font-semibold"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="hidden xl:inline">Home</span>
              </button>
            )}

            {/* Geolocation Button */}
            <button
              onClick={handleUseLocation}
              disabled={geoLocating}
              title="Use current GPS location"
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 flex items-center gap-1.5 text-xs font-medium"
            >
              <Crosshair className={`w-4 h-4 text-emerald-600 ${geoLocating ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Locate Me</span>
            </button>

            {/* Compare Cities Button */}
            <button
              onClick={onOpenCompare}
              title="Compare air quality between cities"
              className="p-2 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-xl transition border border-slate-200 flex items-center gap-1.5 text-xs font-medium"
            >
              <Scale className="w-4 h-4 text-teal-600" />
              <span className="hidden md:inline">Compare</span>
            </button>

            {/* Current AQI Badge */}
            {airData && (
              <div 
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs ${getAqiColor(airData.pollutants.aqi_us)}`}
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
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
            </button>

            {/* Notification Bell with Badge */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition relative"
                title="Air Quality Alerts"
              >
                <Bell className="w-4 h-4" />
                {airData && airData.alerts && airData.alerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      Atmospheric Alerts
                    </h4>
                    <span className="text-[10px] text-slate-600">{airData?.alerts.length || 0} active</span>
                  </div>

                  <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                    {airData?.alerts && airData.alerts.length > 0 ? (
                      airData.alerts.map((alert, i) => (
                        <div 
                          key={i} 
                          className={`p-2.5 rounded-xl border text-xs ${
                            alert.type === 'danger' 
                              ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                              : alert.type === 'warning'
                              ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                              : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          }`}
                        >
                          <p className="font-bold text-xs">{alert.title}</p>
                          <p className="text-[11px] mt-0.5 opacity-90">{alert.message}</p>
                          <p className="text-[10px] font-semibold mt-1 text-slate-700">Action: {alert.action}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-600 text-center py-4">No critical pollution warnings at this time.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Profile / Preferences Wizard */}
            <button
              onClick={onOpenOnboarding}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200 hidden sm:flex items-center gap-1.5 text-xs font-semibold"
              title={`Configure profile for ${userProfile?.name || 'Resident'}`}
              aria-label="Open Personalization Wizard"
            >
              <User className="w-4 h-4 text-emerald-600" />
              <span className="hidden lg:inline">{userProfile?.name || 'Profile'}</span>
            </button>

            {/* Profile / Preferences Button */}
            <button
              onClick={onOpenSettings}
              className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition border border-slate-200"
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
