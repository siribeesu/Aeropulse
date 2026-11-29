import React from 'react';
import { CommunityChallenge } from '../../types';

interface CommunityChallengesListProps {
  challenges: CommunityChallenge[];
  onJoinChallenge: (id: string) => void;
}

export const CommunityChallengesList: React.FC<CommunityChallengesListProps> = ({
  challenges,
  onJoinChallenge
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {challenges.map((c) => (
        <div
          key={c.id}
          className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {c.duration}
              </span>
              <span className="text-xs font-semibold text-slate-500">{c.participants_count} joined</span>
            </div>

            <h3 className="font-bold text-base text-slate-900 mt-3">{c.title}</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{c.description}</p>

            <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Impact Goal:</span>
              <span className="font-bold text-emerald-800">{c.target_metric}</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              {c.co2_saved_kg} kg CO2 saved
            </span>
            <button
              onClick={() => onJoinChallenge(c.id)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
            >
              Join Challenge
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
