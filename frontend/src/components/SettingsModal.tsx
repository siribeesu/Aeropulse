import React, { useEffect, useRef } from 'react';
import { X, Shield, User, Sliders, CheckCircle2, Cpu } from 'lucide-react';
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
  onOpenOnboarding
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      // Focus the modal container
      modalRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        if (previousActiveElement.current && previousActiveElement.current.focus) {
          previousActiveElement.current.focus();
        }
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      tabIndex={-1}
      ref={modalRef}
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800" aria-hidden="true">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 id="settings-modal-title" className="font-bold text-slate-900 text-base">Settings & System Security</h3>
              <p className="text-xs text-slate-500">Manage profile parameters, AI engine status, and privacy</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            aria-label="Close Settings Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* User Profile Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span className="font-bold text-xs text-slate-800">Active Profile Parameters</span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onOpenOnboarding();
                }}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded"
              >
                Reconfigure Profile
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <div><span className="font-semibold text-slate-700">City:</span> {profile?.city || 'Default'}</div>
              <div><span className="font-semibold text-slate-700">Occupation:</span> {profile?.occupation || 'General'}</div>
              <div><span className="font-semibold text-slate-700">Transit:</span> {profile?.transport_mode || 'Public / Personal'}</div>
              <div><span className="font-semibold text-slate-700">Budget:</span> {profile?.budget_preference || 'Moderate'}</div>
              <div className="col-span-2"><span className="font-semibold text-slate-700">Household Vulnerability:</span> {profile?.vulnerable_members || 'None reported'}</div>
              <div className="col-span-2"><span className="font-semibold text-slate-700">Session Isolation:</span> Active (Isolated Multi-Tenant Token)</div>
            </div>
          </div>

          {/* AI Advisory Engine Status */}
          <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span className="font-bold text-xs text-teal-950">Aura GenAI Advisory Architecture</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                <CheckCircle2 className="w-3 h-3 text-teal-600" /> Secure Server-Side
              </span>
            </div>

            <p className="text-xs text-teal-900 leading-relaxed">
              AI inference is executed securely through the backend with zero browser API key exposure. 
              Grounded in the WHO 2021 Air Quality Guidelines, EPA Clean Air Delivery standards, and DEFRA 2023 emission models.
            </p>
          </div>

          {/* Privacy & Safety Guarantee */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 text-xs space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-emerald-900">
              <Shield className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              Privacy & Open Environmental Standards
            </div>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              All atmospheric measurements are sourced directly from Open-Meteo high-resolution global weather and atmospheric chemistry feeds.
              Personal profile data is isolated per browser session via cryptographic UUID tokens. Community incident reports use 1.1 km coordinate fuzzing to prevent home location exposure.
            </p>
          </div>

        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
