import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Crosshair } from 'lucide-react';
import { api } from '../../api';
import { CitySearchResult } from '../../types';

interface CitySearchDropdownProps {
  onSelectCity: (city: string, lat: number, lon: number) => void;
}

export const CitySearchDropdown: React.FC<CitySearchDropdownProps> = ({ onSelectCity }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CitySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [geoLocating, setGeoLocating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
        console.error('City search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLocating(false);
        onSelectCity('Current Location', pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGeoLocating(false);
        console.warn('Geolocation denied or unavailable:', err.message);
        alert('Location access was denied or timed out. You can manually search for your city!');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="flex-1 max-w-xl relative" ref={containerRef}>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (e.target.value.length < 2) setSearchResults([]);
          }}
          onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
          placeholder="Search any global city or neighborhood (e.g. Delhi, London, Tokyo)..."
          aria-label="Search city or neighborhood"
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          className="w-full pl-10 pr-12 py-2 bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-xs sm:text-sm font-medium rounded-2xl border border-transparent focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition text-slate-900 placeholder:text-slate-500"
        />
        <button
          onClick={handleUseLocation}
          disabled={geoLocating}
          aria-label="Use current GPS location"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-200/60 rounded-xl transition disabled:opacity-50"
          title="Detect my GPS coordinates"
        >
          <Crosshair className={`w-4 h-4 ${geoLocating ? 'animate-spin text-emerald-600' : ''}`} />
        </button>
      </div>

      {showDropdown && searchResults.length > 0 && (
        <div
          role="listbox"
          aria-label="City search results"
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 max-h-72 overflow-y-auto"
        >
          <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {isSearching ? 'Searching...' : 'Select Matching City'}
          </div>
          {searchResults.map((city, idx) => (
            <button
              key={`${city.name}-${city.latitude}-${idx}`}
              role="option"
              aria-selected={false}
              onClick={() => {
                onSelectCity(city.name, city.latitude, city.longitude);
                setShowDropdown(false);
                setSearchQuery('');
              }}
              className="w-full px-4 py-2 text-left hover:bg-emerald-50 transition flex items-center justify-between group"
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-xs sm:text-sm text-slate-800 group-hover:text-emerald-950 block">
                    {city.name}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {[city.admin1, city.country].filter(Boolean).join(', ')}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400 group-hover:text-emerald-800">
                {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
