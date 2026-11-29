import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface WeeklyChartItem {
  day: string;
  co2_saved: number;
}

interface ImpactWeeklyChartProps {
  data: WeeklyChartItem[];
}

export const ImpactWeeklyChart: React.FC<ImpactWeeklyChartProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
      <h3 className="font-bold text-slate-900 text-sm mb-1">Weekly Sustainable Trip Trajectory</h3>
      <p className="text-xs text-slate-500 mb-4">Estimated daily avoided CO2 (kg) across last 7 days</p>

      {/* Accessible Table for Screen Readers */}
      <div className="sr-only">
        <h4>Weekly Carbon Avoidance Summary Table</h4>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>CO2 Avoided (kg)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, idx) => (
              <tr key={idx}>
                <td>{item.day}</td>
                <td>{item.co2_saved} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderRadius: '12px',
                border: 'none',
                color: '#fff',
                fontSize: '12px'
              }}
              formatter={(val: any) => [`${val} kg`, 'CO2 Avoided']}
            />
            <Bar dataKey="co2_saved" fill="#059669" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
