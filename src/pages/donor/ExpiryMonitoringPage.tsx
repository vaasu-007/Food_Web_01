import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ShieldAlert, HeartHandshake } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeExpiryRisk, getDaysUntil } from '../../services/api';
import { RiskIndicator } from '../../components/common/RiskIndicator';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { RiskLevel } from '../../types';
import { ExpiryModelPanel } from '../../components/ai/ExpiryModelPanel';

export const ExpiryMonitoringPage: React.FC = () => {
  const { inventory } = useApp();
  const navigate = useNavigate();
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [sortBy, setSortBy] = useState<'soonest' | 'surplus'>('soonest');

  const enriched = useMemo(() => {
    return inventory
      .map((item) => ({
        ...item,
        risk: computeExpiryRisk(item.expiryDate),
        daysToExpiry: getDaysUntil(item.expiryDate),
      }))
      .filter((item) => riskFilter === 'All' || item.risk === riskFilter)
      .sort((a, b) =>
        sortBy === 'soonest'
          ? a.daysToExpiry - b.daysToExpiry
          : b.predictedSurplus - a.predictedSurplus
      );
  }, [inventory, riskFilter, sortBy]);

  const counts = {
    High: inventory.filter((i) => computeExpiryRisk(i.expiryDate) === 'High').length,
    Medium: inventory.filter((i) => computeExpiryRisk(i.expiryDate) === 'Medium').length,
    Low: inventory.filter((i) => computeExpiryRisk(i.expiryDate) === 'Low').length,
  };

  return (
    <div className="space-y-6">
      <ExpiryModelPanel />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">
            AI Expiry Monitoring
          </h1>
          <p className="text-xs text-slate-500">
            Prioritize near-expiry batches for kitchen specials or surplus food donation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <FilterDropdown
            label="Risk:"
            value={riskFilter}
            onChange={(v) => setRiskFilter(v as 'All' | RiskLevel)}
            options={[
              { label: 'All Risk Levels', value: 'All' },
              { label: `High Risk (${counts.High})`, value: 'High' },
              { label: `Medium Risk (${counts.Medium})`, value: 'Medium' },
              { label: `Low Risk (${counts.Low})`, value: 'Low' },
            ]}
          />
          <FilterDropdown
            label="Sort:"
            value={sortBy}
            onChange={(v) => setSortBy(v as 'soonest' | 'surplus')}
            options={[
              { label: 'Soonest Expiry', value: 'soonest' },
              { label: 'Highest Predicted Surplus', value: 'surplus' },
            ]}
          />
        </div>
      </div>

      {/* Required ML Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold">Important Safety Disclaimer (Demo Prediction)</p>
          <p className="mt-0.5 text-amber-800">
            ML expiry risk scores and predicted surplus are demo decision-support estimates and{' '}
            <strong>not a food safety certification</strong>. Always perform physical quality and
            temperature checks before serving or donating food.
          </p>
        </div>
      </div>

      {/* Risk Summary Pills */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setRiskFilter(riskFilter === 'High' ? 'All' : 'High')}
          className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50/70 p-4 text-left transition hover:bg-red-50"
        >
          <div>
            <p className="text-xs font-semibold text-red-700">High Risk Products</p>
            <p className="mt-1 font-display text-2xl font-bold text-red-900">{counts.High}</p>
          </div>
          <AlertTriangle className="h-6 w-6 text-red-600" />
        </button>

        <button
          type="button"
          onClick={() => setRiskFilter(riskFilter === 'Medium' ? 'All' : 'Medium')}
          className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left transition hover:bg-amber-50"
        >
          <div>
            <p className="text-xs font-semibold text-amber-700">Medium Risk Products</p>
            <p className="mt-1 font-display text-2xl font-bold text-amber-900">{counts.Medium}</p>
          </div>
          <AlertTriangle className="h-6 w-6 text-amber-600" />
        </button>

        <button
          type="button"
          onClick={() => setRiskFilter(riskFilter === 'Low' ? 'All' : 'Low')}
          className="flex items-center justify-between rounded-2xl border border-forest-200 bg-forest-50/70 p-4 text-left transition hover:bg-forest-50"
        >
          <div>
            <p className="text-xs font-semibold text-forest-700">Low Risk Products</p>
            <p className="mt-1 font-display text-2xl font-bold text-forest-900">{counts.Low}</p>
          </div>
          <HeartHandshake className="h-6 w-6 text-forest-700" />
        </button>
      </div>

      {/* Product Risk Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {enriched.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={item.thumbnail}
                    alt={item.productName}
                    className="h-12 w-12 rounded-xl shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-850">
                      {item.productName}
                    </h3>
                    <p className="font-mono text-[11px] text-slate-500">Batch: {item.batchId}</p>
                  </div>
                </div>
                <StatusBadge status={item.risk} />
              </div>

              <div className="mt-4">
                <RiskIndicator level={item.risk} daysLeft={item.daysToExpiry} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-cream-50 p-3 text-xs">
                <div>
                  <p className="text-slate-500">Available Qty</p>
                  <p className="font-semibold text-slate-850">
                    {item.quantity} {item.unit}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Avg Daily Use</p>
                  <p className="font-semibold text-slate-850">
                    {item.avgDailyConsumption} {item.unit}/day
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Expiry Date</p>
                  <p className="font-semibold text-slate-850">{item.expiryDate}</p>
                </div>
                <div>
                  <p className="text-slate-500">Predicted Surplus</p>
                  <p className="font-semibold text-forest-800">
                    {item.predictedSurplus} {item.unit}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => navigate('/donor/donations')}
                className="flex-1 rounded-xl bg-forest-800 py-2 text-xs font-semibold text-white transition hover:bg-forest-900"
              >
                Create Donation Listing
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
