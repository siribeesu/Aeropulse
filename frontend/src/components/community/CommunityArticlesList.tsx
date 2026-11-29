import React from 'react';
import { CommunityArticle } from '../../types';

interface CommunityArticlesListProps {
  articles: CommunityArticle[];
}

export const CommunityArticlesList: React.FC<CommunityArticlesListProps> = ({ articles }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {articles.map((art) => (
        <div
          key={art.id}
          className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {art.category}
              </span>
              <span className="text-xs text-slate-400">{art.read_time}</span>
            </div>

            <h3 className="font-bold text-base text-slate-900 mt-3">{art.title}</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{art.summary}</p>
          </div>

          <div className="mt-4 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs text-emerald-950">
            <span className="font-bold block text-[10px] uppercase text-emerald-800">
              Actionable Rule:
            </span>
            <p className="text-[11px] mt-0.5">{art.action_takeaway}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
