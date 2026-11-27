import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Flame, 
  Car, 
  Zap, 
  Bus, 
  AlertTriangle, 
  BookOpen, 
  Plus, 
  ThumbsUp, 
  MapPin, 
  CheckCircle, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  TrendingUp, 
  X,
  Eye,
  Shield
} from 'lucide-react';
import { CommunityChallenge, CommunityReport, CommunityArticle, AirQualityData } from '../types';
import { api } from '../api';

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

  // New report form
  const [locName, setLocName] = useState('');
  const [incType, setIncType] = useState('Waste burning');
  const [desc, setDesc] = useState('');
  const [severity, setSeverity] = useState('Moderate');
  const [privacy, setPrivacy] = useState('Anonymous');

  const loadData = async () => {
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
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleJoinChallenge = async (id: string) => {
    try {
      await api.joinChallenge(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpvoteReport = async (id: number) => {
    try {
      await api.upvoteCommunityReport(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim() || !desc.trim()) return;
    try {
      await api.createCommunityReport({
        city: airData.city,
        location_name: locName,
        latitude: airData.latitude,
        longitude: airData.longitude,
        incident_type: incType,
        description: desc,
        severity: severity,
        privacy_level: privacy
      });
      setShowReportModal(false);
      setLocName('');
      setDesc('');
      loadData();
    } catch (err) {
      console.error(err);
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
              Community Clean-Air Alliance
            </span>
            <span className="text-xs text-slate-500">Local awareness & civic incident reporting</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Community Awareness & Action
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Join clean-air challenges, report neighborhood pollution incidents, and access science-backed guides.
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-900 to-teal-900 text-white p-5 rounded-3xl shadow-sm">
          <span className="text-[11px] text-emerald-200 uppercase font-bold tracking-wider block mb-1">
            Collective CO2 Saved
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white">
            {achievements?.community_co2_saved_kg || 21469} <span className="text-xs font-normal">kg</span>
          </span>
          <span className="text-[10px] text-emerald-300 block mt-1">By local community participants</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-1">
            Active Citizens
          </span>
          <span className="text-2xl sm:text-3xl font-black text-slate-900">
            {achievements?.total_active_participants || 5197}
          </span>
          <span className="text-[10px] text-emerald-700 font-semibold block mt-1">Pledging sustainable habits</span>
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
          <span className="text-[10px] text-emerald-700 font-semibold block mt-1">Authority notice & remedy</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 max-w-md">
        <button
          onClick={() => setActiveTab('challenges')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'challenges' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Weekly Challenges
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'reports' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Incident Map & Reports
        </button>
        <button
          onClick={() => setActiveTab('articles')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
            activeTab === 'articles' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Clean-Air Library
        </button>
      </div>

      {/* 1. WEEKLY CHALLENGES TAB */}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((c) => (
            <div key={c.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition">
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
                  onClick={() => handleJoinChallenge(c.id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  Join Challenge
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. INCIDENT REPORTS TAB */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Civic Privacy Safeguard:</strong> Exact GPS coordinates and reporter names are anonymized. Reports help municipal authorities dispatch anti-smog water sprinklers and fine illegal open burning.
              </span>
            </div>
            <button
              onClick={() => setShowReportModal(true)}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition shrink-0"
            >
              + File New Report
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((r) => (
              <div key={r.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                      r.severity === 'Critical' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {r.severity} Severity
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{r.status}</span>
                  </div>

                  <div className="mt-3">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-600" />
                      {r.location_name}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-1">
                      {r.incident_type}
                    </span>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {r.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Privacy: {r.privacy_level}</span>
                  <button
                    onClick={() => handleUpvoteReport(r.id)}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{r.upvotes} Upvotes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CLEAN-AIR LIBRARY TAB */}
      {activeTab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <div key={art.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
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
                <span className="font-bold block text-[10px] uppercase text-emerald-800">Actionable Rule:</span>
                <p className="text-[11px] mt-0.5">{art.action_takeaway}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Incident Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Report Pollution Incident
              </h3>
              <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Location / Street Landmark</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ring Road Junction or Sector 8 Park"
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Incident Category</label>
                <select
                  value={incType}
                  onChange={(e) => setIncType(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Waste burning">Waste / Dry Leaf Burning</option>
                  <option value="Visible industrial smoke">Visible Industrial Chimney Smoke</option>
                  <option value="Construction dust">Construction Dust / Unsprinkled Soil</option>
                  <option value="Heavy vehicle exhaust">Heavy Diesel Vehicle Exhaust</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Severity</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Moderate">Moderate (Localized odor/smoke)</option>
                  <option value="High">High (Impacting multiple blocks)</option>
                  <option value="Critical">Critical (Zero visibility / hazardous)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Incident Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe visible flames, smoke color, approximate time..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Privacy Level</label>
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value)}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
                >
                  <option value="Anonymous">Anonymous (Do not show my handle)</option>
                  <option value="Public handle">Public Resident Handle</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-xs"
                >
                  Submit Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
