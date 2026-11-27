import React from 'react';
import { 
  X, 
  Snowflake, 
  CloudFog, 
  ShieldAlert, 
  Sun, 
  Baby, 
  HeartPulse, 
  Users, 
  CheckCircle2, 
  ArrowRight,
  Flame,
  Wind
} from 'lucide-react';

interface WinterSmogGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskAIAboutSmog?: () => void;
}

export const WinterSmogGuideModal: React.FC<WinterSmogGuideModalProps> = ({
  isOpen,
  onClose,
  onAskAIAboutSmog
}) => {
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smog-guide-title"
    >
      <div 
        className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 text-white p-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-teal-300 shadow-inner">
              <CloudFog className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15 inline-block mb-1">
                Family & Community Winter Protocol
              </span>
              <h2 id="smog-guide-title" className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Severe Winter Smog & Thermal Inversion Guide
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close winter smog guide modal"
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition focus:outline-none focus:ring-2 focus:ring-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-xs sm:text-sm leading-relaxed">
          
          {/* Section 1: The Physics of Thermal Inversion */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-teal-600" />
              1. The Atmospheric Physics of Winter Smog
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In normal summer conditions, warm air near the ground rises, naturally carrying vehicular exhaust, industrial fumes, and dust upward into the upper atmosphere.
            </p>
            <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-700">
              <strong className="text-emerald-800">What happens in winter?</strong> Cold, dense air settles at ground level while a warmer air layer sits above it. This acts like a giant atmospheric lid (thermal inversion), trapping fine PM2.5, NO2, and toxic particulates near street level with zero upward dispersion until afternoon sunlight temporarily warms the ground.
            </div>
          </div>

          {/* Section 2: Vulnerable Family Groups Matrix */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              2. Family Vulnerability & Defense Matrix
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Baby className="w-4 h-4 text-amber-600" />
                  <span>Infants & Children</span>
                </div>
                <p className="text-[11px] text-amber-950 leading-relaxed">
                  Breathe 2× faster per kg of body weight than adults, and walk closer to vehicle exhaust level. Their developing lungs are vulnerable to lifelong alveolar scarring.
                </p>
                <div className="text-[10px] font-bold text-amber-800 bg-white/80 p-2 rounded-lg border border-amber-200">
                  Action: Keep indoor exercise during morning smog; use certified pediatric KF94 masks when outside.
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-rose-900 font-bold text-xs">
                  <HeartPulse className="w-4 h-4 text-rose-600" />
                  <span>Seniors & Asthmatics</span>
                </div>
                <p className="text-[11px] text-rose-950 leading-relaxed">
                  Fine PM2.5 crosses into blood capillaries, triggering vascular inflammation, asthma exacerbation, hypertension spikes, and cardiac strain.
                </p>
                <div className="text-[10px] font-bold text-rose-800 bg-white/80 p-2 rounded-lg border border-rose-200">
                  Action: Maintain 30-day rescue inhaler buffer; avoid all early morning and late night outdoor walks.
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-2">
                <div className="flex items-center gap-2 text-teal-900 font-bold text-xs">
                  <ShieldAlert className="w-4 h-4 text-teal-600" />
                  <span>Pregnant Women</span>
                </div>
                <p className="text-[11px] text-teal-950 leading-relaxed">
                  Ultra-fine particulates and polycyclic aromatic hydrocarbons (PAHs) cross the placental barrier, increasing risks of preterm labor and low birth weight.
                </p>
                <div className="text-[10px] font-bold text-teal-800 bg-white/80 p-2 rounded-lg border border-teal-200">
                  Action: Run true HEPA bedroom purifiers; strictly seal windows during morning inversion peaks.
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Daily Routine Smog Timetable */}
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
            <h3 className="font-extrabold text-sm sm:text-base text-emerald-950 flex items-center gap-2">
              <Sun className="w-4 h-4 text-emerald-700" />
              3. The Smog Clock: When to Act
            </h3>
            <ul className="text-xs text-emerald-900 space-y-1.5 list-disc list-inside">
              <li><strong>06:00 – 10:00 (Red Zone):</strong> Inversion at its worst + morning commute exhaust. Never jog outdoors; keep windows sealed.</li>
              <li><strong>12:30 – 14:30 (Ventilation Window):</strong> Sunlight breaks the inversion layer; wind speeds pick up. Optimal brief 15-minute cross-ventilation window.</li>
              <li><strong>18:00 – 21:00 (Evening Peak):</strong> Evening traffic + nocturnal cooling causes pollution to surge again. Run indoor purifiers on medium/high mode.</li>
            </ul>
          </div>

          {/* Section 4: Household Smoke Traps to Avoid */}
          <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 space-y-1.5">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-600" />
              Eliminate Secondary Indoor Inversion Sources
            </h4>
            <p className="text-slate-600">
              During severe smog events, avoid burning incense, dhoop, scented candles, or mosquito coils. In an enclosed, sealed home, one incense stick can raise indoor PM2.5 higher than outdoor street air.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-slate-500 font-medium">
            Based on WHO, EPA, and AIIMS respiratory health guidelines.
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onAskAIAboutSmog && (
              <button
                onClick={() => {
                  onClose();
                  onAskAIAboutSmog();
                }}
                className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
              >
                <span>Ask Aura More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};