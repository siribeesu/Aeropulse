import React, { useState, useEffect } from 'react';
import { X, Scale, Plus, RefreshCw, MapPin } from 'lucide-react';
import { AirQualityData } from '../types';
import { api } from '../api';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAirData: AirQualityData | null;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  currentAirData
}) => {
  const [citiesToCompare, setCitiesToCompare] = useState<Array<{ name: string; latitude: number; longitude: number }>>([
    { name: currentAirData?.city || 'New Delhi', latitude: currentAirData?.latitude || 28.6139, longitude: currentAirData?.longitude || 77.2090 },
    { name: 'London', latitude: 51.5074, longitude: -0.1278 }
  ]);
  const [results, setResults] = useState<AirQualityData[]>([]);
  const [loading, setLoading] = useState(false);
  const [newCityName, setNewCityName] = useState('');

  const PRESET_PAIRS = [
    { label: "Delhi vs London", pair: [{ name: "New Delhi", latitude: 28.6139, longitude: 77.2090 }, { name: "London", latitude: 51.5074, longitude: -0.1278 }] },
    { label: "Beijing vs NYC", pair: [{ name: "Beijing", latitude: 39.9042, longitude: 116.4074 }, { name: "New York", latitude: 40.7128, longitude: -74.0060 }] },
    { label: "Lahore vs Dubai", pair: [{ name: "Lahore", latitude: 31.5497, longitude: 74.3436 }, { name: "Dubai", latitude: 25.2048, longitude: 55.2708 }] },
    { label: "Tokyo vs Mumbai", pair: [{ name: "Tokyo", latitude: 35.6762, longitude: 139.6503 }, { name: "Mumbai", latitude: 19.0760, longitude: 72.8777 }] }
  ];

  const handleRunComparison = async (cities = citiesToCompare) => {
    setLoading(true);
    try {
      const data = await api.compareLocations(cities);
      setResults(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    
    const timer = setTimeout(() => {
      handleRunComparison();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddCity = async () => {
    if (!newCityName.trim()) return;
    try {
      const search = await api.searchCities(newCityName);
      if (search && search.length > 0) {
        const top = search[0];
        setCitiesToCompare(prev => [...prev, { name: top.name, latitude: top.latitude, longitude: top.longitude }]);
        setNewCityName('');
      } else {
        alert("Location not found. Please try another city.");
      }
    } catch {
      alert("Error searching location.");
    }
  };

  const handleRemoveCity = (index: number) => {
    setCitiesToCompare(prev => prev.filter((_, i) => i !== index));
  };

  const getAqiColor = (aqi: number) => {
    if (aqi <= 50) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (aqi <= 100) return 'text-amber-600 bg-amber-50 border-amber-200';
    if (aqi <= 150) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (aqi <= 200) return 'text-red-600 bg-red-50 border-red-200';
    if (aqi <= 300) return 'text-purple-600 bg-purple-50 border-purple-200';
    return 'text-rose-950 bg-rose-50 border-rose-200';
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full border border-slate-100 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-900 to-emerald-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 text-emerald-300">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 id="compare-modal-title" className="font-bold text-white text-base">Multi-City Air Quality Comparison</h3>
              <p className="text-xs text-emerald-100/80">Compare real-time PM2.5, AQI, and weather across worldwide locations</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Close comparison modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* City Selection Pills */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 block">Locations in Comparison Set (Max 4)</label>
            <div className="flex flex-wrap gap-2">
              {citiesToCompare.map((c, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{c.name}</span>
                  {citiesToCompare.length > 1 && (
                    <button 
                      onClick={() => handleRemoveCity(idx)} 
                      aria-label={`Remove ${c.name} from comparison`}
                      className="text-slate-400 hover:text-rose-600 ml-1 focus:outline-none focus:ring-1 focus:ring-rose-500 rounded"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Preset Comparison Pairs */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Presets:</span>
              {PRESET_PAIRS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setCitiesToCompare(p.pair);
                    handleRunComparison(p.pair);
                  }}
                  className="px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold transition"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Add new city */}
            {citiesToCompare.length < 4 && (
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Type city to add (e.g. Paris, Tokyo, Mumbai)..."
                  aria-label="Type city name to add to comparison"
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCity()}
                  className="flex-1 text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleAddCity}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add City
                </button>
                <button
                  onClick={() => handleRunComparison()}
                  disabled={loading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Compare Now
                </button>
              </div>
            )}
          </div>

          {/* Results Comparison Table */}
          {results.length > 0 ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="p-3">City</th>
                    <th className="p-3">US AQI</th>
                    <th className="p-3">Condition</th>
                    <th className="p-3">PM2.5 (µg/m³)</th>
                    <th className="p-3">PM10</th>
                    <th className="p-3">Temp</th>
                    <th className="p-3">Wind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50/60 transition">
                      <td className="p-3 font-bold text-slate-900 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        {r.city}
                      </td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-lg font-extrabold text-xs border ${getAqiColor(r.pollutants.aqi_us)}`}>
                          {r.pollutants.aqi_us}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-700">{r.pollutants.aqi_category}</td>
                      <td className="p-3 font-mono font-bold text-slate-800">{r.pollutants.pm2_5}</td>
                      <td className="p-3 font-mono text-slate-600">{r.pollutants.pm10}</td>
                      <td className="p-3 text-slate-700">{r.weather.temperature}°C</td>
                      <td className="p-3 text-slate-700">{r.weather.wind_speed} km/h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <Scale className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-medium">Click "Compare Now" to fetch synchronized live atmospheric metrics.</p>
            </div>
          )}

        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
