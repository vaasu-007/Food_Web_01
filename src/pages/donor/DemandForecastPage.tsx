import React, { useState } from 'react';
import { TrendingUp, Flame, Snowflake } from 'lucide-react';
import { ChartCard } from '../../components/common/ChartCard';
import { ForecastChart } from '../../components/charts/ForecastChart';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { DEMAND_FORECAST_DATA } from '../../data/mockData';

export const DemandForecastPage: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<string>('All Products');
  const [dateRange, setDateRange] = useState<string>('Next 7 Days');

  const data = DEMAND_FORECAST_DATA[selectedProduct] || DEMAND_FORECAST_DATA['All Products'];

  const totalPredicted = data.reduce((sum, d) => sum + d.predicted, 0);
  const totalHistorical = data.reduce((sum, d) => sum + d.historical, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">Demand Forecasting</h1>
          <p className="text-xs text-slate-500">
            Demo demand projections comparing historical usage with upcoming 7-day forecasts.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Product:"
            value={selectedProduct}
            onChange={setSelectedProduct}
            options={Object.keys(DEMAND_FORECAST_DATA).map((k) => ({ label: k, value: k }))}
          />
          <FilterDropdown
            label="Range:"
            value={dateRange}
            onChange={setDateRange}
            options={[
              { label: 'Next 7 Days', value: 'Next 7 Days' },
              { label: 'Next 14 Days (Scaled Demo)', value: 'Next 14 Days' },
            ]}
          />
        </div>
      </div>

      {/* High & Low Demand Highlights */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2 text-xs font-semibold text-forest-700">
            <TrendingUp className="h-4 w-4" />
            7-Day Projected Demand
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-850">
            {totalPredicted} units
          </p>
          <p className="mt-1 text-xs text-slate-500">
            vs {totalHistorical} historical units ({dateRange})
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <Flame className="h-4 w-4" />
            High-Demand Products
          </div>
          <p className="mt-2 font-display text-base font-bold text-emerald-950">
            Basmati Aged Rice, Artisan Multigrain Loaves
          </p>
          <p className="mt-1 text-xs text-emerald-800">Peak demand expected on Day 6 (Weekend)</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <Snowflake className="h-4 w-4" />
            Low-Demand Products
          </div>
          <p className="mt-2 font-display text-base font-bold text-amber-950">
            Baby Spinach Leaves, Cold-Pressed Green Juice
          </p>
          <p className="mt-1 text-xs text-amber-800">Consider smaller batch orders or donations</p>
        </div>
      </div>

      <ChartCard
        title={`Historical vs Predicted Demand — ${selectedProduct}`}
        subtitle="Clearly labeled demo forecast curve (not live ML inference)"
      >
        <ForecastChart data={data} height={320} />
      </ChartCard>

      {/* Weekly Demand Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-soft">
        <div className="border-b border-cream-200 px-5 py-3.5">
          <h3 className="font-display text-sm font-semibold text-slate-850">
            Weekly Demand Breakdown ({selectedProduct})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3">Historical Sales</th>
                <th className="px-4 py-3">Predicted Demand</th>
                <th className="px-4 py-3">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200/70">
              {data.map((row) => {
                const delta = row.predicted - row.historical;
                return (
                  <tr key={row.day} className="hover:bg-forest-50/40">
                    <td className="px-4 py-3 font-medium text-slate-850">{row.day}</td>
                    <td className="px-4 py-3 text-slate-600">{row.historical} units</td>
                    <td className="px-4 py-3 font-semibold text-forest-800">
                      {row.predicted} units
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-700">
                      {delta >= 0 ? `+${delta}` : delta} units
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
