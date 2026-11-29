import React, { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../api';

interface ImpactLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogSaved: () => void;
  transportOptions: string[];
}

export const ImpactLogModal: React.FC<ImpactLogModalProps> = ({
  isOpen,
  onClose,
  onLogSaved,
  transportOptions
}) => {
  const [logDist, setLogDist] = useState(15);
  const [logBase, setLogBase] = useState('Petrol Car');
  const [logNew, setLogNew] = useState('Metro / Train');
  const [logNotes, setLogNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.logImpactAction({
        action_type: 'transit_shift',
        distance_km: logDist,
        baseline_mode: logBase,
        new_mode: logNew,
        notes: logNotes || `Commuted ${logDist}km via ${logNew}`
      });
      onLogSaved();
      onClose();
    } catch (err) {
      console.error('Failed to log impact action:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="impact-log-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 p-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 id="impact-log-modal-title" className="font-bold text-base text-slate-900">
            Record a Sustainable Commute
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveTrip} className="space-y-3">
          <div>
            <label htmlFor="log-dist-input" className="text-xs font-semibold text-slate-700 block mb-1">
              Distance (km)
            </label>
            <input
              id="log-dist-input"
              type="number"
              min="1"
              max="200"
              value={logDist}
              onChange={(e) => setLogDist(Number(e.target.value))}
              required
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="log-base-select" className="text-xs font-semibold text-slate-700 block mb-1">
              Baseline Mode (Replaced)
            </label>
            <select
              id="log-base-select"
              value={logBase}
              onChange={(e) => setLogBase(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {transportOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="log-new-select" className="text-xs font-semibold text-slate-700 block mb-1">
              New Sustainable Mode (Used)
            </label>
            <select
              id="log-new-select"
              value={logNew}
              onChange={(e) => setLogNew(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {transportOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="log-notes-input" className="text-xs font-semibold text-slate-700 block mb-1">
              Notes (Optional)
            </label>
            <input
              id="log-notes-input"
              type="text"
              placeholder="e.g., Cycled to work instead of driving"
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save & Calculate Impact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
