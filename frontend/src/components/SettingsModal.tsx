import React, { useState } from 'react';
import { X, Key, Shield, RefreshCw, Check, Sparkles, User, Sliders } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onSaveProfile: (updated: Partial<UserProfile>) => void;
  onOpenOnboarding: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  onOpenOnboarding
}) => {
  const [apiKey, setApiKey] = useState(profile?.api_key_override || '');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSaveApiKey = () => {
    onSaveProfile({ api_key_override: apiKey });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Settings & AI Configuration</h3>
              <p className="text-xs text-slate-500">Manage API keys and environmental personalization</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* User Profile Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-xs text-slate-800">Active Profile Details</span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenOnboarding();
                }}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline"
              >
                Edit Wizard
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div><span className="font-medium text-slate-600">City:</span> {profile?.city}</div>
              <div><span className="font-medium text-slate-600">Occupation:</span> {profile?.occupation}</div>
              <div><span className="font-medium text-slate-600">Commute:</span> {profile?.transport_mode}</div>
              <div><span className="font-medium text-slate-600">Budget:</span> {profile?.budget_preference}</div>
              <div className="col-span-2"><span className="font-medium text-slate-600">Vulnerable:</span> {profile?.vulnerable_members}</div>
            </div>
          </div>

          {/* Optional Gemini API Key Configuration */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-teal-600" />
                Google Gemini API Key (Optional)
              </label>
              <span className="text-[10px] text-slate-600 font-mono">Backend .env or UI</span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              AeroPulse runs out-of-the-box with our built-in environmental reasoning engine.
              Adding your personal Gemini API key activates unlimited direct generative reasoning powered by Google's Gemini models.
            </p>

            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
              />
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              >
                {saved ? <Check className="w-4 h-4" /> : 'Save'}
              </button>
            </div>
            {saved && (
              <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> API Key saved securely to backend session.
              </p>
            )}
          </div>

          {/* Privacy & Safety Guarantee */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-emerald-900">
              <Shield className="w-4 h-4 text-emerald-600" />
              Privacy & Open Environmental Standards
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              All atmospheric measurements are sourced directly from Open-Meteo high-resolution global weather and air quality sensors.
              Personal lifestyle preferences are preserved in local storage and private backend session. No third-party ad tracking.
            </p>
          </div>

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
