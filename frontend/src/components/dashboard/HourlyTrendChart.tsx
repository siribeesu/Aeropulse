import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { HourlyTrend } from '../../types';

interface HourlyTrendChartProps {
  hourlyTrends: HourlyTrend[];
}

export const HourlyTrendChart: React.FC<HourlyTrendChartProps> = ({ hourlyTrends }) => {
  return (
    <div>
      {/* Screen-reader accessible table for 24-hour progression */}
      <div className="sr-only">
        <h4>24-Hour Air Quality Data Summary</h4>
        <table>
          <caption>24-Hour Forecast AQI and Ventilation Advisory</caption>
          <thead>
            <tr>
              <th scope="col">Hour</th>
              <th scope="col">AQI</th>
              <th scope="col">Ventilation Advisory</th>
            </tr>
          </thead>
          <tbody>
            {hourlyTrends.slice(0, 12).map((h, i) => (
              <tr key={i}>
                <td>{h.time}</td>
                <td>{h.aqi_us}</td>
                <td>{h.safe_for_ventilation ? 'Safe for ventilation' : 'Keep windows closed'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="h-64 sm:h-72 w-full pt-4" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} interval={3} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 'dataMax + 20']} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderRadius: '12px',
                border: 'none',
                color: '#fff',
                fontSize: '12px',
              }}
              formatter={(val: any) => [`${val} AQI`, 'Pollution Level']}
            />
            <ReferenceLine
              y={100}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{ value: 'Moderate 100', fill: '#f59e0b', fontSize: 10 }}
            />
            <ReferenceLine
              y={150}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: 'Unhealthy 150', fill: '#ef4444', fontSize: 10 }}
            />
            <Area
              type="monotone"
              dataKey="aqi_us"
              stroke="#059669"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#aqiGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
