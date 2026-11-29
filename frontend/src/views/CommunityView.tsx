import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  AlertTriangle
} from 'lucide-react';
import { CommunityChallenge, CommunityReport, CommunityArticle, AirQualityData } from '../types';
import { api } from '../api';
import { CommunityAchievementsCards } from '../components/community/CommunityAchievementsCards';
import { CommunityChallengesList } from '../components/community/CommunityChallengesList';
import { CommunityReportsList } from '../components/community/CommunityReportsList';
import { CommunityArticlesList } from '../components/community/CommunityArticlesList';
import { NewReportModal } from '../components/community/NewReportModal';

interface CommunityViewProps {
  airData: AirQualityData;
}

export const CommunityView: React.FC<CommunityViewProps> = ({ airData }) => {
  const [challenges, setChallenges] = useState<CommunityChallenge[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [articles, setArticles] = useState<CommunityArticle[]>([]);
  const [achievements, setAchievements] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'challenges' | 'reports' | 'articles'>('challenges');
  const [showReportModal, setShowReportModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [chal, rep, art, ach] = await Promise.all([
        api.getCommunityChallenges(),
        api.getCommunityReports(),
        api.getArticles(),
        api.getCommunityAchievements()
      ]);
      setChallenges(chal || []);
      setReports(rep || []);
      setArticles(art || []);
      setAchievements(ach);
    } catch (e) {
      console.error('Failed to load community data:', e);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleJoinChallenge = async (id: string) => {
    try {
      await api.joinChallenge(id);
      loadData();
    } catch (e) {
      console.error('Failed to join challenge:', e);
    }
  };

  const handleUpvoteReport = async (id: number) => {
    try {
      await api.upvoteCommunityReport(id);
      loadData();
    } catch (e) {
      console.error('Failed to upvote report:', e);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Civic Engagement & Action
            </span>
            <span className="text-xs text-slate-500">Connecting clean-air advocates in {airData.city}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Community Action & Hotspot Reporting
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Take part in verified neighborhood emission reduction challenges or report local open burning and industrial smoke.
          </p>
        </div>

        <button
          onClick={() => setShowReportModal(true)}
          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/20 transition flex items-center gap-2 self-start md:self-center"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Report Pollution Incident</span>
        </button>
      </div>

      {/* Community Achievements Counter Cards */}
      <CommunityAchievementsCards achievements={achievements} />

      {/* Navigation Sub-Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 max-w-md">
        <button
          onClick={() => setActiveTab('challenges')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'challenges'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Weekly Challenges
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'reports'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Incident Map & Reports
        </button>
        <button
          onClick={() => setActiveTab('articles')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'articles'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Clean-Air Library
        </button>
      </div>

      {/* Sub-Tab Contents */}
      {activeTab === 'challenges' && (
        <CommunityChallengesList
          challenges={challenges}
          onJoinChallenge={handleJoinChallenge}
        />
      )}

      {activeTab === 'reports' && (
        <CommunityReportsList
          reports={reports}
          onUpvoteReport={handleUpvoteReport}
          onOpenReportModal={() => setShowReportModal(true)}
        />
      )}

      {activeTab === 'articles' && <CommunityArticlesList articles={articles} />}

      {/* Incident Report Modal */}
      <NewReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onReportCreated={loadData}
        city={airData.city}
      />
    </div>
  );
};
