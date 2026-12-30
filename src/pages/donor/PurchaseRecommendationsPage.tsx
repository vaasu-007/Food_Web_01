import React, { useState } from 'react';
import { ShoppingCart, Info, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FilterDropdown } from '../../components/common/FilterDropdown';

export const PurchaseRecommendationsPage: React.FC = () => {
  const { recommendations, addToast } = useApp();
  const [urgencyFilter, setUrgencyFilter] = useState('All');

  const filtered = recommendations.filter(
    (r) => urgencyFilter === 'All' || r.urgency === urgencyFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">
            Smart Purchase Recommendations
          </h1>
          <p className="text-xs text-slate-500">
            Demo replenishment guidance factoring usable stock, safety buffer, and incoming orders.
          </p>
        </div>
        <FilterDropdown
          label="Priority:"
          value={urgencyFilter}
          onChange={setUrgencyFilter}
          options={[
            { label: 'All Recommendations', value: 'All' },
            { label: 'Urgent', value: 'Urgent' },
            { label: 'Normal', value: 'Normal' },
            { label: 'No Purchase Needed', value: 'No Purchase Needed' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((rec) => (
          <div
            key={rec.id}
            className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft transition hover:shadow-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-base font-semibold text-slate-850">
                    {rec.productName}
                  </h3>
                  <StatusBadge status={rec.urgency} />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{rec.category}</p>
              </div>

              {rec.recommendedPurchaseQty > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    addToast({
                      title: 'Draft Purchase Order Created',
                      description: `Ordered ${rec.recommendedPurchaseQty} ${rec.unit} of ${rec.productName} (Demo).`,
                      variant: 'success',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Order {rec.recommendedPurchaseQty} {rec.unit}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-forest-50 px-3 py-2 text-xs font-semibold text-forest-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Stock Sufficient
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-cream-50 p-3.5 text-xs sm:grid-cols-5">
              <div>
                <p className="text-slate-500">Usable Stock</p>
                <p className="font-semibold text-slate-850">
                  {rec.currentUsableStock} {rec.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Predicted Demand</p>
                <p className="font-semibold text-slate-850">
                  {rec.predictedDemand} {rec.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Safety Stock</p>
                <p className="font-semibold text-slate-850">
                  {rec.safetyStock} {rec.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Incoming Qty</p>
                <p className="font-semibold text-slate-850">
                  {rec.incomingPurchaseQty} {rec.unit}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Recommended Order</p>
                <p className="font-bold text-forest-800">
                  {rec.recommendedPurchaseQty} {rec.unit}
                </p>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-2 text-xs text-slate-600">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-700" />
              <span>{rec.explanation}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
