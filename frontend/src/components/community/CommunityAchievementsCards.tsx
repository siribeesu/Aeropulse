import React from 'react';

interface AchievementsData {
  community_co2_saved_kg?: number;
  total_active_participants?: number;
  pollution_incidents_reported?: number;
  incidents_resolved_rate?: string;
}

interface CommunityAchievementsCardsProps {
  achievements: AchievementsData | null;
}

export const CommunityAchievementsCards: React.FC<CommunityAchievementsCardsProps> = ({
  achievements
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-white p-5 rounded-3xl shadow-sm">
        <span className="text-[11px] text-emerald-200 uppercase font-bold tracking-wider block mb-1">
          Collective CO2 Saved
        </span>
        <span className="text-2xl sm:text-3xl font-black text-white">
          {achievements?.community_co2_saved_kg || 21469} <span className="text-xs font-normal">kg</span>
        </span>
        <span className="text-[10px] text-emerald-300 block mt-1">
          By local community participants
        </span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-1">
          Active Citizens
        </span>
        <span className="text-2xl sm:text-3xl font-black text-slate-900">
          {achievements?.total_active_participants || 5197}
        </span>
        <span className="text-[10px] text-emerald-700 font-semibold block mt-1">
          Pledging sustainable habits
        </span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-1">
          Incidents Reported
        </span>
        <span className="text-2xl sm:text-3xl font-black text-slate-900">
          {achievements?.pollution_incidents_reported || 21}
        </span>
        <span className="text-[10px] text-slate-500 block mt-1">Waste fires & smoke hot-spots</span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
        <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-1">
          Action Resolution Rate
        </span>
        <span className="text-2xl sm:text-3xl font-black text-slate-900">
          {achievements?.incidents_resolved_rate || '89%'}
        </span>
        <span className="text-[10px] text-emerald-700 font-semibold block mt-1">
          Authority notice & remedy
        </span>
      </div>
    </div>
  );
};
