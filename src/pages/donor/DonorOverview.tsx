import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Boxes,
  Clock,
  AlertTriangle,
  Sparkles,
  HeartHandshake,
  Trash2,
  Leaf,
  ArrowRight,
  BellRing,
} from 'lucide-react';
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
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/common/ChartCard';
import { ForecastChart } from '../../components/charts/ForecastChart';
import { FoodImage } from '../../components/common/FoodImage';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useApp } from '../../context/AppContext';
import {
  WEEKLY_INVENTORY_CHART,
  WASTE_TRENDS_CHART,
  CATEGORY_COLORS,
} from '../../data/mockData';
import { API_ENDPOINTS, apiRequest, computeExpiryRisk } from '../../services/api';

interface DemandSummary {
  daily: { day: string; historical: number; predicted: number }[];
  disclaimer?: string;
}

export const DonorOverview: React.FC = () => {
  const { inventory, donations, requests, notifications } = useApp();
  const [demand, setDemand] = useState<DemandSummary | null>(null);
  useEffect(() => {
    apiRequest<DemandSummary>(API_ENDPOINTS.ai.demoDemandSummary)
      .then(setDemand)
      .catch(() => setDemand(null));
  }, []);
  const navigate = useNavigate();

  const totalProducts = inventory.length;
  const totalQuantity = inventory.reduce((sum, i) => sum + i.quantity, 0);
  const expiringSoon = inventory.filter((i) => computeExpiryRisk(i.expiryDate) === 'Medium').length;
  const highRisk = inventory.filter((i) => computeExpiryRisk(i.expiryDate) === 'High').length;
  const predictedSurplus = inventory.reduce((sum, i) => sum + i.predictedSurplus, 0);
  const totalDonations = donations.length;

  const categoryCounts = Object.entries(
    inventory.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.quantity;
      return acc;
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_COLORS[name as keyof typeof CATEGORY_COLORS] || '#166534',
  }));

  const highRiskItems = inventory.filter((i) => computeExpiryRisk(i.expiryDate) !== 'Low').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header + Donation Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-forest-900 via-forest-800 to-emerald-800 p-6 text-white shadow-card sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-forest-200">
            <Leaf className="h-3.5 w-3.5" />
            Donor Sustainability Hub
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold">
            {predictedSurplus} units of surplus predicted this week
          </h1>
          <p className="mt-1 text-xs text-forest-100/85 sm:text-sm">
            List eligible near-expiry items on the Donation Marketplace before they spoil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/donor/donations')}
            className="inline-flex items-center gap-2 rounded-xl bg-forest-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-400"
          >
            Publish Donation
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/donor/expiry')}
            className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            Review Expiry Risks
          </button>
        </div>
      </div>

      {/* 8 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={totalProducts}
          subtitle="Active inventory batches"
          icon={Package}
          accent="green"
          trend="+2 batches this week"
          onClick={() => navigate('/donor/inventory')}
        />
        <StatCard
          title="Inventory Quantity"
          value={`${totalQuantity} units`}
          subtitle="Across 4 storage zones"
          icon={Boxes}
          accent="emerald"
          trend="94% stock accuracy"
        />
        <StatCard
          title="Expiring Soon"
          value={expiringSoon}
          subtitle="Within 2–5 days"
          icon={Clock}
          accent="amber"
          trend="Action recommended"
          trendPositive={false}
          onClick={() => navigate('/donor/expiry')}
        />
        <StatCard
          title="High Expiry Risk"
          value={highRisk}
          subtitle="Expires within 24–48 hrs"
          icon={AlertTriangle}
          accent="red"
          trend="Prioritize donation"
          trendPositive={false}
          onClick={() => navigate('/donor/expiry')}
        />
        <StatCard
          title="Predicted Surplus"
          value={`${predictedSurplus} units`}
          subtitle="Demo heuristic estimate"
          icon={Sparkles}
          accent="teal"
          trend="Eligible for redistribution"
        />
        <StatCard
          title="Total Donations"
          value={totalDonations}
          subtitle={`${requests.filter((r) => r.status === 'Pending').length} pending requests`}
          icon={HeartHandshake}
          accent="green"
          trend="+18% vs last month"
          onClick={() => navigate('/donor/donations')}
        />
        <StatCard
          title="Food Waste (Dec)"
          value="34 kg"
          subtitle="Down from 82 kg in Jul"
          icon={Trash2}
          accent="amber"
          trend="-58% waste reduction"
        />
        <StatCard
          title="Food Saved"
          value="312 kg"
          subtitle="Saved & redistributed (Demo)"
          icon={Leaf}
          accent="emerald"
          trend="+36 kg vs Nov"
          onClick={() => navigate('/donor/analytics')}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Weekly Inventory Trends"
          subtitle="Daily stock on hand vs consumption & donations (kg)"
          className="lg:col-span-7"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_INVENTORY_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="usedKg" name="Consumed (kg)" fill="#166534" radius={[6, 6, 0, 0]} />
                <Bar dataKey="donatedKg" name="Donated (kg)" fill="#22C55E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Product Category Distribution"
          subtitle="Current stock share by food category"
          className="lg:col-span-5"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryCounts}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryCounts.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Food Waste & Donation Statistics"
          subtitle="6-month trend: food wasted vs saved & donated (kg)"
          className="lg:col-span-6"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={WASTE_TRENDS_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="savedKg"
                  name="Food Saved (kg)"
                  stroke="#166534"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="donatedKg"
                  name="Donated (kg)"
                  stroke="#22C55E"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="wastedKg"
                  name="Wasted (kg)"
                  stroke="#EF4444"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="7-Day Demand Forecast (Trained Model, Sample Data)"
          subtitle="Model forecast vs actual sales, five sample products"
          className="lg:col-span-6"
        >
          {demand ? (
            <ForecastChart
              data={demand.daily.map((d) => ({ day: d.day, historical: d.historical, predicted: d.predicted }))}
              height={288}
              historicalLabel="Actual sales"
              predictedLabel="Model forecast"
            />
          ) : (
            <p className="text-sm text-slate-500">Loading forecast… (backend must be running)</p>
          )}
        </ChartCard>
      </div>

      {/* Visual Expiry Alerts + Recent Activity Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-850">
                Visual Expiry Alerts
              </h3>
              <p className="text-xs text-slate-500">Batches needing immediate attention</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/donor/expiry')}
              className="text-xs font-semibold text-forest-700 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {highRiskItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50 p-3"
              >
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={item.thumbnail}
                    alt={item.productName}
                    className="h-12 w-12 rounded-xl"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-850">{item.productName}</p>
                    <p className="text-xs text-slate-500">
                      {item.batchId} • {item.quantity} {item.unit} • Expires {item.expiryDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={item.status} />
                  <button
                    type="button"
                    onClick={() => navigate('/donor/donations')}
                    className="rounded-lg bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-900"
                  >
                    Donate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <BellRing className="h-4 w-4 text-forest-700" />
            <h3 className="font-display text-base font-semibold text-slate-850">
              Recent Activity Timeline
            </h3>
          </div>
          <div className="space-y-4">
            {notifications.slice(0, 4).map((n) => (
              <div key={n.id} className="relative flex gap-3 pl-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-forest-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-850">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{n.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
