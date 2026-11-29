import React from 'react';
import { Wind, Sparkles, ArrowRight, Bot, Check } from 'lucide-react';
import { AirQualityData, UserProfile } from '../../types';

interface LandingHeroProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  onLaunchDashboard: () => void;
  onOpenAssistant: () => void;
  onOpenOnboarding: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  airData,
  userProfile,
  onLaunchDashboard,
  onOpenAssistant,
  onOpenOnboarding,
}) => {
  return (
    <>
      {/* 1. Landing Navigation Header */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Wind className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                AeroPulse
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  GenAI
                </span>
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#features" className="hover:text-emerald-700 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-emerald-700 transition">
              How It Works
            </a>
            <a href="#calculator" className="hover:text-emerald-700 transition">
              Impact Simulator
            </a>
            <a href="#faq" className="hover:text-emerald-700 transition">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenOnboarding}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-xl transition"
            >
              Preferences
            </button>
            <button
              onClick={onLaunchDashboard}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  {userProfile?.name
                    ? `Tailored for ${userProfile.name} in ${userProfile.city}`
                    : 'Winter Smog & Urban Clean-Air Intelligence'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Breathe Cleaner. <br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Protect Your Family
                </span>{' '}
                <br />
                From Severe Smog.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                AeroPulse goes far beyond displaying raw AQI numbers. Powered by real-time atmospheric
                modeling and GenAI, it explains what pollution means for your health, plans diurnal schedules
                around thermal inversions, optimizes indoor ventilation, and calculates personal emission
                reductions.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={onLaunchDashboard}
                  className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition hover:-translate-y-0.5"
                >
                  <span>Open Live Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onOpenAssistant}
                  className="px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2 transition hover:-translate-y-0.5"
                >
                  <Bot className="w-4 h-4 text-emerald-600" />
                  <span>Chat with Aura AI</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>WHO 24-hr Guidelines</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Zero Fake Data Guarantee</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>100,000+ Global Cities</span>
                </div>
              </div>
            </div>

            {/* Hero Right: Live Interactive Card Preview */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xl relative overflow-hidden space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-bold text-xs text-slate-900">
                      Live Atmospheric Feed: {airData?.city || 'New Delhi'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    Open-Meteo
                  </span>
                </div>

                {/* AQI Big Stat */}
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-slate-600 tracking-wider">
                      US Air Quality Index
                    </span>
                    <div className="text-5xl font-black text-slate-900 mt-1">
                      {airData?.pollutants.aqi_us || 212}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 rounded-xl text-xs font-extrabold bg-rose-600 text-white shadow-xs">
                      {airData?.pollutants.aqi_category || 'Very Poor'}
                    </span>
                    <span className="text-[11px] text-slate-600 block mt-1">
                      PM2.5: <strong>{airData?.pollutants.pm2_5 || 62.9} µg/m³</strong>
                    </span>
                  </div>
                </div>

                {/* Sample GenAI Structured Card */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Bot className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Aura AI Structured Insight:</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    <strong>Action:</strong> Shift morning cardio indoors. Surface thermal inversion traps
                    exhaust near ground level. A safe 15-minute cross-ventilation window opens around 13:30.
                  </p>
                </div>

                {/* Safe Window & Weather Chips */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                      Safe Window Today
                    </span>
                    <span className="font-bold text-emerald-950 mt-0.5 block">
                      {airData?.safe_window_today.recommended_time || '13:30 - 15:30'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-600 block">
                      Temperature & Wind
                    </span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      {airData?.weather.temperature || 22}°C • {airData?.weather.wind_speed || 3} km/h
                    </span>
                  </div>
                </div>

                <button
                  onClick={onLaunchDashboard}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <span>Explore Full Matrix in Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
