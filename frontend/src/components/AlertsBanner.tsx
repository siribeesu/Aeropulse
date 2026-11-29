import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, CheckCircle, Info, X, ArrowRight } from 'lucide-react';
import { AlertItem } from '../types';

interface AlertsBannerProps {
  alerts: AlertItem[];
  onOpenAssistantWithTopic?: (topic: string) => void;
}

export const AlertsBanner: React.FC<AlertsBannerProps> = ({ alerts, onOpenAssistantWithTopic }) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const activeAlerts = alerts.filter(a => !dismissedIds.includes(a.id));

  if (activeAlerts.length === 0) return null;

  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-rose-50/90 border-rose-200 text-rose-950',
          icon: AlertCircle,
          iconColor: 'text-rose-600',
          badge: 'bg-rose-600 text-white'
        };
      case 'warning':
        return {
          bg: 'bg-amber-50/90 border-amber-200 text-amber-950',
          icon: AlertTriangle,
          iconColor: 'text-amber-600',
          badge: 'bg-amber-600 text-white'
        };
      case 'success':
        return {
          bg: 'bg-emerald-50/90 border-emerald-200 text-emerald-950',
          icon: CheckCircle,
          iconColor: 'text-emerald-600',
          badge: 'bg-emerald-600 text-white'
        };
      default:
        return {
          bg: 'bg-slate-50 border-slate-200 text-slate-900',
          icon: Info,
          iconColor: 'text-slate-600',
          badge: 'bg-slate-600 text-white'
        };
    }
  };

  const primaryAlert = activeAlerts[0];
  const style = getAlertStyle(primaryAlert.type);
  const Icon = style.icon;

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 pt-3" role="region" aria-label="Air Quality Advisory Banner">
      <div className={`p-4 rounded-2xl border transition shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${style.bg}`}>
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 rounded-xl bg-white shadow-xs shrink-0 mt-0.5 sm:mt-0">
            <Icon className={`w-5 h-5 ${style.iconColor}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider ${style.badge}`}>
                {primaryAlert.type}
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">{primaryAlert.title}</h4>
            </div>
            <p className="text-xs mt-1 text-slate-700 leading-relaxed">{primaryAlert.message}</p>
            <p className="text-[11px] font-semibold text-emerald-800 mt-1">Recommended Action: {primaryAlert.action}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          {onOpenAssistantWithTopic && (
            <button
              onClick={() => onOpenAssistantWithTopic(`How should I protect myself and my family given this alert: ${primaryAlert.title}?`)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 shadow-xs transition flex items-center gap-1.5"
            >
              Ask AI What To Do
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setDismissedIds(prev => [...prev, primaryAlert.id])}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
            title="Dismiss alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
