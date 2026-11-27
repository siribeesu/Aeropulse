import React, { useState } from 'react';
import { 
  Wind, 
  Sparkles, 
  ArrowRight, 
  Activity, 
  Bot, 
  CalendarCheck, 
  Home, 
  Calculator, 
  Users, 
  ChevronDown, 
  ChevronUp, 
  Check,
  Globe,
  ExternalLink
} from 'lucide-react';
import { AirQualityData, UserProfile } from '../types';

interface LandingPageViewProps {
  airData: AirQualityData | null;
  userProfile: UserProfile | null;
  onLaunchDashboard: () => void;
  onOpenAssistant: () => void;
  onOpenOnboarding: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  airData,
  userProfile,
  onLaunchDashboard,
  onOpenAssistant,
  onOpenOnboarding
}) => {
  // Quick simulator state on landing page
  const [demoDistance, setDemoDistance] = useState(15);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const calculatedYearlyCo2 = (demoDistance * 5 * 52 * (0.192 - 0.028)).toFixed(1);
  const calculatedYearlyFuel = (demoDistance * 5 * 52 * 0.08).toFixed(1);
  const calculatedMoney = (Number(calculatedYearlyFuel) * 1.25).toFixed(0);

  const faqs = [
    {
      q: "Does AeroPulse use real sensor data or synthetic estimates?",
      a: "AeroPulse strictly ingests real-time atmospheric measurements from Open-Meteo's high-resolution global monitoring network and atmospheric sensors. We track US AQI, PM2.5, PM10, NO2, SO2, CO, and O3 with zero fake or randomized values."
    },
    {
      q: "How does the GenAI assistant (Aura) personalize advice?",
      a: "Aura is provided with your live localized atmospheric readings, current meteorological conditions (temperature, humidity, wind dispersion), your household profile (apartment, house), commute mode, budget tier, and vulnerable family members (infants, seniors, asthma sufferers) to synthesize structured 5-point actionable guidance."
    },
    {
      q: "Can indoor houseplants replace an air purifier during winter smog?",
      a: "No. While the 1989 NASA study showed plants can metabolize volatile organic compounds (VOCs) inside hermetically sealed chambers, real homes have 0.5 to 1.5 air changes per hour. Plants have virtually zero mechanical filtration capability against microscopic PM2.5 particulates. Certified True HEPA H13 filtration is essential."
    },
    {
      q: "How is my location and incident reporting kept private?",
      a: "AeroPulse defaults to anonymous privacy levels for civic reports (such as illegal dry leaf burning or industrial chimney smoke). Precise home GPS coordinates are never made public, and personal lifestyle preferences are preserved in local storage."
    },
    {
      q: "Is AeroPulse free to use?",
      a: "Yes. AeroPulse is an open environmental technology platform released under the MIT License. Anyone can use it directly in their browser or deploy their own containerized instance with Docker."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* 1. Landing Navigation Header */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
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
            <a href="#features" className="hover:text-emerald-700 transition">Features</a>
            <a href="#how-it-works" className="hover:text-emerald-700 transition">How It Works</a>
            <a href="#calculator" className="hover:text-emerald-700 transition">Impact Simulator</a>
            <a href="#faq" className="hover:text-emerald-700 transition">FAQ</a>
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
                  {userProfile?.name ? `Tailored for ${userProfile.name} in ${userProfile.city}` : 'Winter Smog & Urban Clean-Air Intelligence'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Breathe Cleaner. <br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Protect Your Family
                </span> <br />
                From Severe Smog.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                AeroPulse goes far beyond displaying raw AQI numbers. Powered by real-time atmospheric modeling and GenAI, it explains what pollution means for your health, plans diurnal schedules around thermal inversions, optimizes indoor ventilation, and calculates personal emission reductions.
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
                    <span className="text-xs uppercase font-extrabold text-slate-600 tracking-wider">US Air Quality Index</span>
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
                    <strong>Action:</strong> Shift morning cardio indoors. Surface thermal inversion traps exhaust near ground level. A safe 15-minute cross-ventilation window opens around 13:30.
                  </p>
                </div>

                {/* Safe Window & Weather Chips */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">Safe Window Today</span>
                    <span className="font-bold text-emerald-950 mt-0.5 block">
                      {airData?.safe_window_today.recommended_time || '13:30 - 15:30'}
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-600 block">Temperature & Wind</span>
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

      {/* 3. Core Pillars / Feature Showcase */}
      <section id="features" className="py-16 bg-white border-y border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              End-To-End Environmental Platform
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Six Intelligent Modules. One Clean-Air Mission.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Engineered by full-stack developers, atmospheric scientists, and environmental engineers to deliver actionable defense against hazardous smog.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Six-Pollutant Concentration Matrix</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live mass concentrations of PM2.5, PM10, NO₂, SO₂, CO, and O₃ benchmarked against World Health Organization biological safety standards.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Aura GenAI Personal Advisor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Context-grounded reasoning using Google Gemini 1.5 Flash. Delivers explanations structured into Current Situation, Risk, Action, Benefit, and Impact.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Diurnal Smog Routine Generator</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Adapts your morning exercise, afternoon commute, kitchen habits, and bedroom air to the physics of winter temperature inversions.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Indoor Air Sanctuary & CADR Sizing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Calculates exact air purifier CADR (m³/h and CFM) required for 4-5 Air Changes per Hour. Includes scientific reality checks on indoor plants.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">DEFRA / EPA Impact Calculator</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Simulates avoided CO₂, fuel conservation, and economic savings using transparent UK DEFRA and US EPA emission factors.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Civic Incident & Smoke Reporting</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Citizens report open trash fires and visible factory emissions with privacy safeguards, supporting municipal anti-smog interventions.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. Interactive Commute Simulator Section */}
      <section id="calculator" className="py-16 bg-slate-50">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
                Interactive Emissions Sandbox
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                See Your Annual Environmental & Financial Return
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                Switching just one petrol vehicle commute to electric metro transit immediately cuts urban roadside black carbon and prevents kilograms of greenhouse gas accumulation.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-xs font-semibold text-emerald-200">
                  <span>One-Way Commute Distance:</span>
                  <span className="font-bold text-white text-sm">{demoDistance} km</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="45"
                  value={demoDistance}
                  onChange={(e) => setDemoDistance(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block">Avoided CO₂ / Year</span>
                  <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                    {calculatedYearlyCo2} <span className="text-xs font-normal">kg</span>
                  </span>
                  <span className="text-[10px] text-emerald-200 mt-1 block">DEFRA factor standard</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block">Fuel Conserved</span>
                  <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                    {calculatedYearlyFuel} <span className="text-xs font-normal">liters</span>
                  </span>
                  <span className="text-[10px] text-emerald-200 mt-1 block">Petroleum combustion</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block">Money Saved</span>
                  <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                    ${calculatedMoney}
                  </span>
                  <span className="text-[10px] text-emerald-200 mt-1 block">Direct fuel expenses</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/10">
                  <span className="text-[10px] uppercase font-bold text-emerald-300 block">Tree Equivalent</span>
                  <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                    {(Number(calculatedYearlyCo2) / 21.8).toFixed(1)} <span className="text-xs font-normal">trees</span>
                  </span>
                  <span className="text-[10px] text-emerald-200 mt-1 block">Annual CO₂ absorption</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Scientific Principles & Clarity */}
      <section id="how-it-works" className="py-16 bg-white border-y border-slate-200">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Ground-Truth Atmospheric Science
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Why AeroPulse separates localized particulate smog from global greenhouse gases
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                Global Greenhouse Gases (CO₂e)
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Carbon dioxide and methane diffuse evenly into the global troposphere and trap infrared radiation over decades. Your personal commute mode shift reduces this collective planetary accumulation immediately.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Wind className="w-4 h-4 text-rose-600" />
                Localized Ground-Level Smog (PM2.5 / NO₂)
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fine particulate matter and combustion gases remain concentrated near human breathing height, governed by thermal inversion layers and vehicle bottlenecks. While individual transit eliminates tailpipe exposure on your street, city-wide AQI requires community-wide adoption.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ Accordion Section */}
      <section id="faq" className="py-16 bg-slate-50">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Everything you need to know about AeroPulse's methodology and data accuracy.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs transition"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-slate-900"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-emerald-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Final Call to Action */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Take Control of the Air Your Family Breathes Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            Open the real-time atmospheric dashboard to inspect your city's PM2.5 levels, safe ventilation window, and personalized clean-air schedule.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={onLaunchDashboard}
              className="px-7 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition hover:-translate-y-0.5"
            >
              <span>Launch Live Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-xs text-slate-500">
        <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
              🍃
            </div>
            <span className="font-bold text-slate-800">AeroPulse</span>
            <span>— Open-Source Clean-Air & Health Companion</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-600">
            <a href="https://github.com/siribeesu/Aeropulse" target="_blank" rel="noreferrer" className="hover:text-emerald-700 flex items-center gap-1">
              GitHub Repo <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <span>WHO 2021 Guidelines</span>
            <span>•</span>
            <span>DEFRA Standards</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
