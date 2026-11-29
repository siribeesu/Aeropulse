import React from 'react';
import { Activity, Bot, CalendarCheck, Home, Calculator, Users } from 'lucide-react';

export const LandingFeatures: React.FC = () => {
  return (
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
            Engineered by full-stack developers, atmospheric scientists, and environmental engineers to
            deliver actionable defense against hazardous smog.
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
              Live mass concentrations of PM2.5, PM10, NO₂, SO₂, CO, and O₃ benchmarked against World Health
              Organization biological safety standards.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Aura GenAI Personal Advisor</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Context-grounded reasoning using Google Gemini 1.5 Flash. Delivers explanations structured into
              Current Situation, Risk, Action, Benefit, and Impact.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Diurnal Smog Routine Generator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Adapts your morning exercise, afternoon commute, kitchen habits, and bedroom air to the physics
              of winter temperature inversions.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Indoor Air Sanctuary & CADR Sizing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Calculates exact air purifier CADR (m³/h and CFM) required for 4-5 Air Changes per Hour.
              Includes scientific reality checks on indoor plants.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">DEFRA / EPA Impact Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Simulates avoided CO₂, fuel conservation, and economic savings using transparent UK DEFRA and US
              EPA emission factors.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:shadow-md transition-all space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Civic Incident & Smoke Reporting</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Citizens report open trash fires and visible factory emissions with privacy safeguards,
              supporting municipal anti-smog interventions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
