import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface ForecastPoint {
  day: string;
  historical: number;
  predicted: number;
}

interface ForecastChartProps {
  data: ForecastPoint[];
  height?: number;
  historicalLabel?: string;
  predictedLabel?: string;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({
  data,
  height = 280,
  historicalLabel = 'Historical Demand',
  predictedLabel = 'Predicted Demand (Demo)',
}) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#166534" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#166534" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22C55E" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
          <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E7E2D8',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area
            type="monotone"
            dataKey="historical"
            name={historicalLabel}
            stroke="#166534"
            strokeWidth={2.5}
            fill="url(#histGrad)"
          />
          <Area
            type="monotone"
            dataKey="predicted"
            name={predictedLabel}
            stroke="#22C55E"
            strokeWidth={2.5}
            strokeDasharray="5 5"
            fill="url(#predGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
