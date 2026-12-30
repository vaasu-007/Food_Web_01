import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartHandshake, Clock, CheckCircle2, PackageCheck, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/common/ChartCard';
import { useApp } from '../../context/AppContext';
import { CATEGORY_COLORS } from '../../data/mockData';

const MONTHLY_COLLECTION = [
  { month: 'Jul', kg: 140, meals: 350 },
  { month: 'Aug', kg: 175, meals: 430 },
  { month: 'Sep', kg: 210, meals: 520 },
  { month: 'Oct', kg: 245, meals: 610 },
  { month: 'Nov', kg: 280, meals: 700 },
  { month: 'Dec', kg: 325, meals: 810 },
];

export const ReceiverOverview: React.FC = () => {
  const { donations, requests } = useApp();
  const navigate = useNavigate();

  const availableCount = donations.filter((d) => d.status === 'Available').length;
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const approvedCount = requests.filter((r) => r.status === 'Approved').length;
  const completedCount = requests.filter((r) => r.status === 'Completed').length;

  const categoryDist = Object.entries(
    donations.reduce<Record<string, number>>((acc, d) => {
      acc[d.category] = (acc[d.category] || 0) + d.quantity;
      return acc;
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_COLORS[name as keyof typeof CATEGORY_COLORS] || '#166534',
  }));

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-900 via-forest-800 to-teal-800 p-6 text-white shadow-card sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-forest-200">
            NGO Redistribution Marketplace
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold">
            {availableCount} fresh food donations available nearby
          </h1>
          <p className="mt-1 text-xs text-forest-100/85 sm:text-sm">
            Browse verified surplus listings, submit pickup requests, and track live collections.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/receiver/donations')}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-forest-500 px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-400 sm:self-auto"
        >
          Browse Food Marketplace
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Available Donations"
          value={availableCount}
          subtitle="Ready for pickup request"
          icon={HeartHandshake}
          accent="green"
          trend="Updated live in demo"
          onClick={() => navigate('/receiver/donations')}
        />
        <StatCard
          title="Pending Requests"
          value={pendingCount}
          subtitle="Awaiting donor approval"
          icon={Clock}
          accent="amber"
          onClick={() => navigate('/receiver/requests')}
        />
        <StatCard
          title="Approved Requests"
          value={approvedCount}
          subtitle="Scheduled for collection"
          icon={CheckCircle2}
          accent="emerald"
          onClick={() => navigate('/receiver/approved')}
        />
        <StatCard
          title="Completed Collections"
          value={completedCount}
          subtitle="Successfully distributed"
          icon={PackageCheck}
          accent="teal"
          onClick={() => navigate('/receiver/history')}
        />
      </div>

      {/* 3 Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Donations Received (Meals)"
          subtitle="Monthly community meals supported (Demo)"
          className="lg:col-span-4"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_COLLECTION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="meals" name="Meals" fill="#166534" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Monthly Food Collection (kg)"
          subtitle="6-month collection volume"
          className="lg:col-span-4"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_COLLECTION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="kg"
                  name="Collected (kg)"
                  stroke="#166534"
                  fill="#22C55E"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Food Category Distribution"
          subtitle="Available & collected by food type"
          className="lg:col-span-4"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDist}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {categoryDist.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};
