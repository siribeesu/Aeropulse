import React from 'react';
import {
  CalendarCheck,
  Sun,
  CloudSun,
  Sunset,
  Moon,
  RefreshCw,
  ShieldCheck,
  Printer,
  Copy,
  Check,
} from 'lucide-react';
import { AirQualityData, UserProfile } from '../types';
import { useDailyRoutine } from '../hooks/useDailyRoutine';
import { RoutineDiurnalBlock } from '../components/planner/RoutineDiurnalBlock';
import { RoutineHabitProgressBar } from '../components/planner/RoutineHabitProgressBar';

interface DailyPlannerViewProps {
  airData: AirQualityData;
  userProfile: UserProfile | null;
}

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({
  airData,
  userProfile,
}) => {
  const {
    routine,
    loading,
    selectedOccupation,
    setSelectedOccupation,
    completedBlocks,
    toggleBlockCompleted,
    copiedRoutine,
    copyRoutineText,
    refreshRoutine,
  } = useDailyRoutine(airData.city, airData.latitude, airData.longitude, userProfile);

  // Calculate diurnal slot based on client clock
  const getCurrentSlot = () => {
    const hour = new Date().getHours() + new Date().getMinutes() / 60;
    if (hour >= 6 && hour < 11.5) return 'morning';
    if (hour >= 11.5 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  };

  const currentSlot = getCurrentSlot();

  const scheduleBlocks = [
    {
      key: 'morning',
      timeSlot: 'Morning (06:00 - 11:30)',
      icon: Sun,
      color: 'from-amber-500/10 to-orange-500/10 text-amber-700 border-amber-200',
      badgeBg: 'bg-amber-100 text-amber-900',
      data: routine?.morning,
    },
    {
      key: 'afternoon',
      timeSlot: 'Afternoon (11:30 - 17:00)',
      icon: CloudSun,
      color: 'from-teal-500/10 to-emerald-500/10 text-teal-700 border-teal-200',
      badgeBg: 'bg-teal-100 text-teal-900',
      data: routine?.afternoon,
    },
    {
      key: 'evening',
      timeSlot: 'Evening (17:00 - 21:00)',
      icon: Sunset,
      color: 'from-indigo-500/10 to-purple-500/10 text-indigo-700 border-indigo-200',
      badgeBg: 'bg-indigo-100 text-indigo-900',
      data: routine?.evening,
    },
    {
      key: 'night',
      timeSlot: 'Night (21:00 - 06:00)',
      icon: Moon,
      color: 'from-slate-800/10 to-slate-900/10 text-slate-800 border-slate-200',
      badgeBg: 'bg-slate-200 text-slate-900',
      data: routine?.night,
    },
  ];

  const completedCount = scheduleBlocks.filter((b) => completedBlocks[b.key]).length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <CalendarCheck className="w-3.5 h-3.5" />
              Dynamic Routine Engine
            </span>
            <span className="text-xs text-slate-500">Based on today's thermal inversion & AQI</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Today's Clean-Air Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Synchronized with <strong className="text-slate-800">{airData.city}</strong> conditions ({routine?.aqi} AQI, {routine?.aqi_category})
          </p>
        </div>

        {/* Occupation Switcher & Refresh */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedOccupation}
            onChange={(e) => setSelectedOccupation(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="Working Professional">Working Professional</option>
            <option value="Student">Student / Scholar</option>
            <option value="Homemaker">Homemaker / Caregiver</option>
            <option value="Senior Citizen">Senior Citizen</option>
            <option value="Remote Worker">Remote Worker</option>
          </select>

          <button
            onClick={refreshRoutine}
            disabled={loading}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Regenerate
          </button>
        </div>
      </div>

      {/* Daily Habit Adherence Progress Tracker */}
      <RoutineHabitProgressBar completedCount={completedCount} totalCount={scheduleBlocks.length} />

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scheduleBlocks.map((block) => (
          <RoutineDiurnalBlock
            key={block.key}
            blockKey={block.key}
            timeSlot={block.timeSlot}
            icon={block.icon}
            color={block.color}
            badgeBg={block.badgeBg}
            plan={block.data}
            isCurrent={block.key === currentSlot}
            isDone={!!completedBlocks[block.key]}
            onToggleComplete={toggleBlockCompleted}
          />
        ))}
      </div>

      {/* Personalization Notes callout */}
      {routine?.personalized_notes && (
        <div className="p-4 rounded-3xl bg-slate-100/80 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
          <div className="space-y-1">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Applied Lifestyle Parameters
            </span>
            <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-0.5">
              {routine.personalized_notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyRoutineText}
              className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition shrink-0"
              title="Copy formatted schedule to clipboard"
            >
              {copiedRoutine ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span>{copiedRoutine ? 'Copied!' : 'Copy Schedule'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Routine
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
