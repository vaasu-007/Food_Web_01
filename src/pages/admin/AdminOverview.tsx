import React from 'react';
import { Users, Building2, ShieldCheck, HeartHandshake, Inbox, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/common/ChartCard';
import { useApp } from '../../context/AppContext';
import { WASTE_TRENDS_CHART } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';

export const AdminOverview: React.FC = () => {
  const { users, donations, requests } = useApp();
  const navigate = useNavigate();

  const businesses = users.filter((u) => u.role === 'donor');
  const ngos = users.filter((u) => u.role === 'receiver');
  const pendingVerifications = users.filter((u) => u.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-forest-950 via-forest-900 to-forest-800 p-6 text-white shadow-card">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-forest-200">
          Platform Administration
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold">FoodWeb Governance & Operations</h1>
        <p className="mt-1 text-xs text-forest-100/85 sm:text-sm">
          Verify businesses & NGOs, monitor donation flows, and review platform-wide impact.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Registered Users"
          value={users.length}
          subtitle={`${pendingVerifications} pending verification`}
          icon={Users}
          accent="green"
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          title="Donor Businesses"
          value={businesses.length}
          subtitle="Restaurants, hotels & hostels"
          icon={Building2}
          accent="emerald"
          onClick={() => navigate('/admin/businesses')}
        />
        <StatCard
          title="Verified NGOs"
          value={ngos.length}
          subtitle="Receiving organizations"
          icon={ShieldCheck}
          accent="teal"
          onClick={() => navigate('/admin/ngos')}
        />
        <StatCard
          title="Platform Donations"
          value={donations.length}
          subtitle={`${requests.length} total requests`}
          icon={HeartHandshake}
          accent="amber"
          onClick={() => navigate('/admin/donations')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Platform Redistribution & Waste Avoided"
          subtitle="Demo monthly metrics across all connected organizations (kg)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WASTE_TRENDS_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E2D8" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="savedKg" name="Food Saved (kg)" fill="#166534" radius={[6, 6, 0, 0]} />
                <Bar dataKey="donatedKg" name="Donated (kg)" fill="#22C55E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-850">
              Pending Account Verifications
            </h3>
            <Inbox className="h-4 w-4 text-forest-700" />
          </div>
          <div className="space-y-3">
            {users
              .filter((u) => u.status === 'pending')
              .map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-850">{u.organizationName}</p>
                    <p className="text-xs text-slate-600">
                      {u.role.toUpperCase()} • {u.city} • {u.verificationNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(u.role === 'donor' ? '/admin/businesses' : '/admin/ngos')
                    }
                    className="rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                  >
                    Review
                  </button>
                </div>
              ))}
            {pendingVerifications === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                All organizations are currently verified.
              </p>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-forest-50 p-3 text-xs text-forest-800">
            <TrendingUp className="h-4 w-4 shrink-0" />
            <span>Platform uptime and demo workflows operating normally.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
