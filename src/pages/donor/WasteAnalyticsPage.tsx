import React from 'react';
import { Download, Trash2, HeartHandshake, PackageCheck, Leaf } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/common/ChartCard';
import { WASTE_TRENDS_CHART } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

const WASTE_BY_CATEGORY = [
  { category: 'Fresh Produce', wasted: 14, donated: 95 },
  { category: 'Bakery & Bread', wasted: 8, donated: 64 },
  { category: 'Prepared Meals', wasted: 6, donated: 52 },
  { category: 'Dairy & Eggs', wasted: 4, donated: 28 },
  { category: 'Beverages', wasted: 2, donated: 18 },
];

export const WasteAnalyticsPage: React.FC = () => {
  const { addToast } = useApp();

  const handleDownloadCsv = () => {
    const rows = [
      ['Month', 'Wasted (kg)', 'Saved (kg)', 'Donated (kg)'],
      ...WASTE_TRENDS_CHART.map((r) => [r.month, r.wastedKg, r.savedKg, r.donatedKg]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foodweb-waste-analytics-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Report Downloaded', description: 'CSV exported successfully.', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">Waste Analytics</h1>
          <p className="text-xs text-slate-500">
            Track food waste reduction, redistribution impact, and category-level sustainability.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
        >
          <Download className="h-4 w-4" />
          Download CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Food Waste (6 mo)"
          value="346 kg"
          subtitle="Demo cumulative metric"
          icon={Trash2}
          accent="amber"
          trend="-58% from Jul to Dec"
        />
        <StatCard
          title="Food Donated"
          value="1,086 kg"
          subtitle="Published & allocated"
          icon={HeartHandshake}
          accent="green"
          trend="+22% QoQ"
        />
        <StatCard
          title="Food Collected"
          value="1,024 kg"
          subtitle="94.3% collection rate"
          icon={PackageCheck}
          accent="emerald"
          trend="Verified NGO pickups"
        />
        <StatCard
          title="Est. Waste Avoided"
          value="1,408 kg"
          subtitle="~3,520 meals preserved"
          icon={Leaf}
          accent="teal"
          trend="Demo sustainability impact"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Monthly Waste vs Food Saved"
          subtitle="6-month trajectory (kg)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WASTE_TRENDS_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="savedKg"
                  name="Saved (kg)"
                  stroke="#166534"
                  fill="#22C55E"
                  fillOpacity={0.22}
                />
                <Area
                  type="monotone"
                  dataKey="wastedKg"
                  name="Wasted (kg)"
                  stroke="#EF4444"
                  fill="#EF4444"
                  fillOpacity={0.15}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Waste vs Donated by Category"
          subtitle="Current month comparison (kg)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WASTE_BY_CATEGORY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="donated" name="Donated (kg)" fill="#166534" radius={[6, 6, 0, 0]} />
                <Bar dataKey="wasted" name="Wasted (kg)" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};
