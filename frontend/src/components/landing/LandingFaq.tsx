import React, { useState } from 'react';
import { Globe, Wind, ChevronDown, ChevronUp, ArrowRight, ExternalLink } from 'lucide-react';

interface LandingFaqProps {
  onLaunchDashboard: () => void;
}

const FAQS = [
  {
    q: 'Does AeroPulse use real sensor data or synthetic estimates?',
    a: "AeroPulse strictly ingests real-time atmospheric measurements from Open-Meteo's high-resolution global monitoring network and atmospheric sensors. We track US AQI, PM2.5, PM10, NO2, SO2, CO, and O3 with zero fake or randomized values.",
  },
  {
    q: 'How does the GenAI assistant (Aura) personalize advice?',
    a: 'Aura is provided with your live localized atmospheric readings, current meteorological conditions (temperature, humidity, wind dispersion), your household profile (apartment, house), commute mode, budget tier, and vulnerable family members (infants, seniors, asthma sufferers) to synthesize structured 5-point actionable guidance.',
  },
  {
    q: 'Can indoor houseplants replace an air purifier during winter smog?',
    a: 'No. While the 1989 NASA study showed plants can metabolize volatile organic compounds (VOCs) inside hermetically sealed chambers, real homes have 0.5 to 1.5 air changes per hour. Plants have virtually zero mechanical filtration capability against microscopic PM2.5 particulates. Certified True HEPA H13 filtration is essential.',
  },
  {
    q: 'How is my location and incident reporting kept private?',
    a: 'AeroPulse defaults to anonymous privacy levels for civic reports (such as illegal dry leaf burning or industrial chimney smoke). Precise home GPS coordinates are never made public, and personal lifestyle preferences are preserved in local storage.',
  },
  {
    q: 'Is AeroPulse free to use?',
    a: 'Yes. AeroPulse is an open environmental technology platform released under the MIT License. Anyone can use it directly in their browser or deploy their own containerized instance with Docker.',
  },
];

export const LandingFaq: React.FC<LandingFaqProps> = ({ onLaunchDashboard }) => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <>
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
                Carbon dioxide and methane diffuse evenly into the global troposphere and trap infrared
                radiation over decades. Your personal commute mode shift reduces this collective planetary
                accumulation immediately.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Wind className="w-4 h-4 text-rose-600" />
                Localized Ground-Level Smog (PM2.5 / NO₂)
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fine particulate matter and combustion gases remain concentrated near human breathing height,
                governed by thermal inversion layers and vehicle bottlenecks. While individual transit
                eliminates tailpipe exposure on your street, city-wide AQI requires community-wide adoption.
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
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs transition"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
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
            Open the real-time atmospheric dashboard to inspect your city's PM2.5 levels, safe ventilation
            window, and personalized clean-air schedule.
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
            <a
              href="https://github.com/siribeesu/Aeropulse"
              target="_blank"
              rel="noreferrer"
              className="hover:text-emerald-700 flex items-center gap-1"
            >
              GitHub Repo <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <span>WHO 2021 Guidelines</span>
            <span>•</span>
            <span>DEFRA Standards</span>
          </div>
        </div>
      </footer>
    </>
  );
};
