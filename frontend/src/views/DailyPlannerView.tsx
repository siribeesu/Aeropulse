import React, { useState, useEffect } from 'react';
import { 
  CalendarCheck, 
  Sun, 
  CloudSun, 
  Sunset, 
  Moon, 
  RefreshCw, 
  CheckCircle2, 
  Circle,
  Clock, 
  Leaf, 
  ShieldCheck, 
  Printer, 
  Copy,
  Check,
  CheckSquare
} from 'lucide-react';
import { AirQualityData, UserProfile, DailyRoutine } from '../types';
import { api } from '../api';

interface DailyPlannerViewProps {
  airData: AirQualityData;
  userProfile: UserProfile | null;
}

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({
  airData,
  userProfile
}) => {
  const [routine, setRoutine] = useState<DailyRoutine | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedOccupation, setSelectedOccupation] = useState(userProfile?.occupation || 'Working Professional');
  const [copiedRoutine, setCopiedRoutine] = useState(false);
  const [completedBlocks, setCompletedBlocks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('aeropulse_completed_blocks');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Calculate current diurnal slot based on user's system clock
  const getCurrentSlot = () => {
    const hour = new Date().getHours() + new Date().getMinutes() / 60;
    if (hour >= 6 && hour < 11.5) return 'morning';
    if (hour >= 11.5 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  };

  const currentSlot = getCurrentSlot();

  const toggleBlockCompleted = (key: string) => {
    setCompletedBlocks(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('aeropulse_completed_blocks', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleCopyRoutine = () => {
    if (!routine) return;
    const text = `AeroPulse Daily Clean-Air Routine for ${routine.city} (${routine.aqi} AQI - ${routine.aqi_category})\n\n` +
      `🌅 Morning (${routine.morning.best_time}):\n${routine.morning.title}\n${routine.morning.recommendation}\nEco Tip: ${routine.morning.eco_tip}\n\n` +
      `☀️ Afternoon (${routine.afternoon.best_time}):\n${routine.afternoon.title}\n${routine.afternoon.recommendation}\nEco Tip: ${routine.afternoon.eco_tip}\n\n` +
      `🌆 Evening (${routine.evening.best_time}):\n${routine.evening.title}\n${routine.evening.recommendation}\nEco Tip: ${routine.evening.eco_tip}\n\n` +
      `🌙 Night (${routine.night.best_time}):\n${routine.night.title}\n${routine.night.recommendation}\nEco Tip: ${routine.night.eco_tip}`;
    navigator.clipboard.writeText(text);
    setCopiedRoutine(true);
    setTimeout(() => setCopiedRoutine(false), 2500);
  };

  const fetchRoutine = async () => {
    setLoading(true);
    try {
      const data = await api.generateDailyRoutine(
        airData.city,
        airData.latitude,
        airData.longitude,
        { ...userProfile, occupation: selectedOccupation } as UserProfile
      );
      setRoutine(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {
      if (isMounted) setLoading(true);
    }, 0);

    api.generateDailyRoutine(
      airData.city,
      airData.latitude,
      airData.longitude,
      userProfile ? { ...userProfile, occupation: selectedOccupation } : null
    ).then((data) => {
      if (isMounted) setRoutine(data);
    }).catch(console.error)
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [airData.city, airData.latitude, airData.longitude, selectedOccupation, userProfile]);

  const scheduleBlocks = [
    {
      key: 'morning',
      timeSlot: 'Morning (06:00 - 11:30)',
      icon: Sun,
      color: 'from-amber-500/10 to-orange-500/10 text-amber-700 border-amber-200',
      badgeBg: 'bg-amber-100 text-amber-900',
      data: routine?.morning
    },
    {
      key: 'afternoon',
      timeSlot: 'Afternoon (11:30 - 17:00)',
      icon: CloudSun,
      color: 'from-teal-500/10 to-emerald-500/10 text-teal-700 border-teal-200',
      badgeBg: 'bg-teal-100 text-teal-900',
      data: routine?.afternoon
    },
    {
      key: 'evening',
      timeSlot: 'Evening (17:00 - 21:00)',
      icon: Sunset,
      color: 'from-indigo-500/10 to-purple-500/10 text-indigo-700 border-indigo-200',
      badgeBg: 'bg-indigo-100 text-indigo-900',
      data: routine?.evening
    },
    {
      key: 'night',
      timeSlot: 'Night (21:00 - 06:00)',
      icon: Moon,
      color: 'from-slate-800/10 to-slate-900/10 text-slate-800 border-slate-200',
      badgeBg: 'bg-slate-200 text-slate-900',
      data: routine?.night
    }
  ];

  const completedCount = scheduleBlocks.filter(b => completedBlocks[b.key]).length;
  const progressPercent = Math.round((completedCount / scheduleBlocks.length) * 100);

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
            onClick={fetchRoutine}
            disabled={loading}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Regenerate
          </button>
        </div>
      </div>

      {/* Daily Habit Adherence Progress Tracker */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner shrink-0">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Clean-Air Habits Progress: <span className="text-emerald-700">{completedCount} of {scheduleBlocks.length} completed</span>
            </h3>
            <p className="text-xs text-slate-500">
              Check off your precautions throughout the day to protect your respiratory health
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 flex items-center gap-3">
          <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden shadow-inner border border-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-teal-500 to-emerald-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-bold text-slate-700 shrink-0 w-8 text-right">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scheduleBlocks.map((block) => {
          const Icon = block.icon;
          const plan = block.data;
          const isCurrent = block.key === currentSlot;
          const isDone = !!completedBlocks[block.key];

          return (
            <div
              key={block.key}
              className={`bg-white rounded-3xl p-6 border transition-all duration-200 flex flex-col justify-between ${
                isCurrent 
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
                  : isDone
                  ? 'border-slate-200 bg-slate-50/40 opacity-95 shadow-xs'
                  : 'border-slate-200/80 shadow-xs hover:shadow-md'
              }`}
            >
              <div>
                {/* Time slot header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl bg-gradient-to-br ${block.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-800">{block.timeSlot}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.2 rounded-md bg-emerald-600 text-white font-extrabold text-[9px] uppercase tracking-wider flex items-center gap-1 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                            Now
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${block.badgeBg}`}>
                      {plan?.protection_tier || 'Active'}
                    </span>
                    
                    {/* Interactive Habit Checkbox Button */}
                    <button
                      onClick={() => toggleBlockCompleted(block.key)}
                      title={isDone ? "Mark as uncompleted" : "Mark as completed"}
                      className={`p-1.5 rounded-xl border transition ${
                        isDone 
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700' 
                          : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Plan Title & Recommendation */}
                <div className="mt-4 space-y-2">
                  <h3 className={`font-bold text-sm ${isDone ? 'text-slate-600 line-through' : 'text-slate-900'}`}>
                    {plan?.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {plan?.recommendation}
                  </p>
                </div>
              </div>

              {/* Timing & Eco footer */}
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Optimal Period:
                  </span>
                  <span className="font-bold text-slate-800 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-200">
                    {plan?.best_time}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-900 flex items-center gap-2">
                  <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Eco Tip:</strong> {plan?.eco_tip}</span>
                </div>
              </div>
            </div>
          );
        })}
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
              onClick={handleCopyRoutine}
              className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition shrink-0"
              title="Copy formatted schedule to clipboard"
            >
              {copiedRoutine ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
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
