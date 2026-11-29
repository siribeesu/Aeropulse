import React from 'react';
import { MapPin, ThumbsUp, Shield } from 'lucide-react';
import { CommunityReport } from '../../types';

interface CommunityReportsListProps {
  reports: CommunityReport[];
  onUpvoteReport: (id: number) => void;
  onOpenReportModal: () => void;
}

export const CommunityReportsList: React.FC<CommunityReportsListProps> = ({
  reports,
  onUpvoteReport,
  onOpenReportModal
}) => {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>Civic Privacy Safeguard:</strong> Exact GPS coordinates and reporter names are
            anonymized. Reports help municipal authorities dispatch anti-smog water sprinklers and fine
            illegal open burning.
          </span>
        </div>
        <button
          onClick={onOpenReportModal}
          className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition shrink-0"
        >
          + File New Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span
                  className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                    r.severity === 'Critical'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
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
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{r.description}</p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Privacy: {r.privacy_level}</span>
              <button
                onClick={() => onUpvoteReport(r.id)}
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
  );
};
