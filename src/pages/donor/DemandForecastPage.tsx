import React, { useEffect, useState } from 'react';
import { TrendingUp, Target, Activity } from 'lucide-react';
import { ChartCard } from '../../components/common/ChartCard';
import { ForecastChart } from '../../components/charts/ForecastChart';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { API_ENDPOINTS, apiRequest } from '../../services/api';

interface DemoSeries {
  id: string;
  name: string;
  start_date: string;
}

interface DemoDailyPoint {
  day: string;
  date: string;
  day_of_week: string;
  predicted: number;
  actual: number;
}

interface DemoForecast {
  series_id: string;
  name: string;
  start_date: string;
  model_version: string;
  disclaimer: string;
  total_7day_predicted: number;
  total_7day_actual: number;
  wape_7day: number | null;
  daily: DemoDailyPoint[];
}

const formatUnits = (value: number) => Math.round(value).toLocaleString();

export const DemandForecastPage: React.FC = () => {
  const [seriesList, setSeriesList] = useState<DemoSeries[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [forecast, setForecast] = useState<DemoForecast | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<DemoSeries[]>(API_ENDPOINTS.ai.demoDemandList)
      .then((list) => {
        if (cancelled) return;
        setSeriesList(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch(() => {
        if (!cancelled) setError('Could not reach the forecasting service. Is the backend running?');
      })
      .finally(() => {
        if (!cancelled) setLoadingList(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setLoadingForecast(true);
    setError(null);
    apiRequest<DemoForecast>(API_ENDPOINTS.ai.demoDemandForecast(selectedId))
      .then((result) => {
        if (!cancelled) setForecast(result);
      })
      .catch(() => {
        if (!cancelled) {
          setForecast(null);
          setError('The forecast could not be loaded for this product.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingForecast(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const chartData = (forecast?.daily ?? []).map((d) => ({
    day: `${d.day_of_week.slice(0, 3)} ${d.date.slice(5)}`,
    historical: d.actual,
    predicted: d.predicted,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">Demand Forecasting</h1>
          <p className="text-xs text-slate-500">
            Trained-model 7-day forecasts for sample products, compared with the actual sales that
            followed in the held-out period.
          </p>
        </div>
        {seriesList.length > 0 && (
          <FilterDropdown
            label="Product:"
            value={selectedId}
            onChange={setSelectedId}
            options={seriesList.map((s) => ({ label: s.name, value: s.id }))}
          />
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
          {error}
        </div>
      )}

      {loadingList && <p className="text-sm text-slate-500">Loading sample products…</p>}

      {forecast && (
        <>
          <div className="rounded-2xl border border-[#E7E2D8] bg-white p-4 text-xs text-slate-600 shadow-soft">
            <span className="font-semibold text-slate-800">Demo data.</span> {forecast.disclaimer}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold text-forest-700">
                <TrendingUp className="h-4 w-4" />
                7-Day Forecast
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-slate-850">
                {formatUnits(forecast.total_7day_predicted)} units
              </p>
              <p className="mt-1 text-xs text-slate-500">From {forecast.start_date}</p>
            </div>

            <div className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold text-forest-700">
                <Activity className="h-4 w-4" />
                Actual Sales (Same 7 Days)
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-slate-850">
                {formatUnits(forecast.total_7day_actual)} units
              </p>
              <p className="mt-1 text-xs text-slate-500">Recorded in the sample data</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <Target className="h-4 w-4" />
                Forecast Error (WAPE)
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-emerald-950">
                {forecast.wape_7day === null ? 'n/a' : `${(forecast.wape_7day * 100).toFixed(1)}%`}
              </p>
              <p className="mt-1 text-xs text-emerald-800">Lower is better. Average daily error vs actual.</p>
            </div>
          </div>

          <ChartCard
            title={`Forecast vs Actual Sales — ${forecast.name}`}
            subtitle="Trained model forecast compared with actual sales, next 7 days (demo sample)"
          >
            <ForecastChart
              data={chartData}
              height={320}
              historicalLabel="Actual sales"
              predictedLabel="Model forecast"
            />
          </ChartCard>

          <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-soft">
            <div className="border-b border-cream-200 px-5 py-3.5">
              <h3 className="font-display text-sm font-semibold text-slate-850">
                Daily Breakdown ({forecast.name})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-cream-100 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Day</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Actual Sales</th>
                    <th className="px-4 py-3">Model Forecast</th>
                    <th className="px-4 py-3">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200/70">
                  {forecast.daily.map((row) => {
                    const diff = row.predicted - row.actual;
                    return (
                      <tr key={row.date} className="hover:bg-forest-50/40">
                        <td className="px-4 py-3 font-medium text-slate-850">
                          {row.day_of_week}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{row.date}</td>
                        <td className="px-4 py-3 text-slate-600">{formatUnits(row.actual)} units</td>
                        <td className="px-4 py-3 font-semibold text-forest-800">
                          {formatUnits(row.predicted)} units
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                          {diff >= 0 ? `+${formatUnits(diff)}` : formatUnits(diff)} units
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {loadingForecast && !forecast && (
        <p className="text-sm text-slate-500">Running the forecast…</p>
      )}
    </div>
  );
};
