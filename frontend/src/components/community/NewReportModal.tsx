import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { api } from '../../api';

interface NewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReportCreated: () => void;
  city?: string;
}

export const NewReportModal: React.FC<NewReportModalProps> = ({
  isOpen,
  onClose,
  onReportCreated,
  city = 'Local Area'
}) => {
  const [locName, setLocName] = useState('');
  const [incType, setIncType] = useState('Waste burning');
  const [desc, setDesc] = useState('');
  const [severity, setSeverity] = useState('Moderate');
  const [privacy, setPrivacy] = useState('Anonymous');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createCommunityReport({
        city,
        location_name: locName,
        incident_type: incType,
        description: desc,
        severity,
        privacy_level: privacy,
        latitude: 28.6139,
        longitude: 77.209
      });
      setLocName('');
      setDesc('');
      onReportCreated();
      onClose();
    } catch (err) {
      console.error('Failed to submit incident report:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between">
          <h3 id="report-modal-title" className="font-bold text-base text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Report Pollution Incident
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreateReport} className="space-y-3">
          <div>
            <label htmlFor="report-loc-input" className="text-xs font-semibold text-slate-700 block mb-1">
              Location / Street Landmark
            </label>
            <input
              id="report-loc-input"
              type="text"
              required
              placeholder="e.g. Ring Road Junction or Sector 8 Park"
              value={locName}
              onChange={(e) => setLocName(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="report-type-select" className="text-xs font-semibold text-slate-700 block mb-1">
              Incident Category
            </label>
            <select
              id="report-type-select"
              value={incType}
              onChange={(e) => setIncType(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Waste burning">Waste / Dry Leaf Burning</option>
              <option value="Visible industrial smoke">Visible Industrial Chimney Smoke</option>
              <option value="Construction dust">Construction Dust / Unsprinkled Soil</option>
              <option value="Heavy vehicle exhaust">Heavy Diesel Vehicle Exhaust</option>
            </select>
          </div>

          <div>
            <label htmlFor="report-severity-select" className="text-xs font-semibold text-slate-700 block mb-1">
              Severity
            </label>
            <select
              id="report-severity-select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Moderate">Moderate (Localized odor/smoke)</option>
              <option value="High">High (Impacting multiple blocks)</option>
              <option value="Critical">Critical (Zero visibility / hazardous)</option>
            </select>
          </div>

          <div>
            <label htmlFor="report-desc-input" className="text-xs font-semibold text-slate-700 block mb-1">
              Incident Description
            </label>
            <textarea
              id="report-desc-input"
              required
              rows={3}
              placeholder="Describe visible flames, smoke color, approximate time..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="report-privacy-select" className="text-xs font-semibold text-slate-700 block mb-1">
              Privacy Level
            </label>
            <select
              id="report-privacy-select"
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Anonymous">Anonymous (No identity recorded)</option>
              <option value="Civic Volunteer">Civic Volunteer (Verified badge)</option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Incident Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
