import React from 'react';
import {
  LayoutDashboard,
  Bot,
  CalendarCheck,
  Home,
  Leaf,
  Calculator,
  Users,
  Settings,
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';
import { AirQualityData } from '../types';

export type NavTab = 
  | 'landing'
  | 'dashboard'
  | 'assistant'
  | 'planner'
  | 'indoor'
  | 'sustainable'
  | 'impact'
  | 'community'
  | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  airData: AirQualityData | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenOnboarding: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  airData,
  mobileOpen,
  onCloseMobile,
  onOpenOnboarding
}) => {
  const navItems = [
    { id: 'landing' as NavTab, label: 'Overview & Home', icon: Sparkles, badge: null },
    { id: 'dashboard' as NavTab, label: 'Live Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'assistant' as NavTab, label: 'AI Assistant', icon: Bot, badge: 'GenAI' },
    { id: 'planner' as NavTab, label: 'Daily Planner', icon: CalendarCheck, badge: null },
    { id: 'indoor' as NavTab, label: 'Indoor Air', icon: Home, badge: null },
    { id: 'sustainable' as NavTab, label: 'Sustainable Living', icon: Leaf, badge: null },
    { id: 'impact' as NavTab, label: 'Impact Tracker', icon: Calculator, badge: 'Live' },
    { id: 'community' as NavTab, label: 'Community', icon: Users, badge: null },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings, badge: null },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-16 z-50 lg:z-10 h-full lg:h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6 flex-1 overflow-y-auto">
          {/* Mobile close button header */}
          <div className="flex items-center justify-between lg:hidden pb-3 border-b border-slate-100">
            <span className="font-bold text-slate-800 text-sm">Navigation</span>
            <button onClick={onCloseMobile} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav role="navigation" aria-label="Main application tabs" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 shadow-xs shadow-emerald-500/10 font-bold border border-emerald-200/60'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick AI Advisor Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-900 to-teal-900 text-white shadow-lg shadow-emerald-900/10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-bold tracking-tight text-white">GenAI Advisor Active</span>
            </div>
            <p className="text-[11px] text-emerald-100/90 leading-relaxed mb-3">
              Grounded with real-time WHO safety standards and user lifestyle variables.
            </p>
            <button
              onClick={() => {
                onSelectTab('assistant');
                onCloseMobile();
              }}
              className="w-full py-1.5 px-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition text-center shadow-xs"
            >
              Ask AI Question
            </button>
          </div>
        </div>

        {/* Sidebar Footer: Sensor Status & Onboarding Shortcut */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sensor Feed
            </span>
            <span className="text-[10px] font-mono bg-slate-200/60 px-1.5 py-0.5 rounded text-slate-700 font-bold">
              {airData ? `${airData.pollutants.aqi_us} AQI` : 'Open-Meteo'}
            </span>
          </div>

          <button
            onClick={() => {
              onOpenOnboarding();
              onCloseMobile();
            }}
            className="w-full text-left py-2 px-3 text-[11px] text-slate-600 hover:text-emerald-700 hover:bg-white rounded-lg transition border border-transparent hover:border-slate-200 flex items-center justify-between"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Update Preferences
            </span>
            <span className="text-slate-400">→</span>
          </button>
        </div>
      </aside>
    </>
  );
};
