import React, { useState, useRef, useEffect } from 'react';
import { Bell, AlertTriangle } from 'lucide-react';
import { AlertItem } from '../../types';

interface NotificationsPopoverProps {
  alerts: AlertItem[];
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({ alerts }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition relative focus-visible:ring-2 focus-visible:ring-emerald-500"
        title="Air Quality Alerts"
        aria-label={`Air Quality Alerts, ${alerts.length} active`}
        aria-expanded={showNotifications}
      >
        <Bell className="w-4 h-4" />
        {alerts.length > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
        )}
      </button>

      {showNotifications && (
        <div
          role="region"
          aria-label="Active Atmospheric Alerts"
          className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in-50 zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              Atmospheric Alerts
            </h4>
            <span className="text-[10px] text-slate-600 font-medium">{alerts.length} active</span>
          </div>

          <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
            {alerts.length > 0 ? (
              alerts.map((alert, i) => (
                <div
                  key={alert.id || i}
                  className={`p-2.5 rounded-xl border text-xs ${
                    alert.type === 'danger'
                      ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                      : alert.type === 'warning'
                      ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <p className="font-bold text-xs">{alert.title}</p>
                  <p className="text-[11px] mt-0.5 opacity-90">{alert.message}</p>
                  <p className="text-[10px] font-semibold mt-1 text-slate-700">Action: {alert.action}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 text-center py-4">No critical pollution warnings at this time.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
