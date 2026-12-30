import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { API_ENDPOINTS, apiRequest } from '../../services/api';

interface ExpiryItemPrediction {
  id: string;
  product_name: string;
  product_category: string;
  warehouse_location: string;
  stock_quantity: number;
  predicted_risk: string;
  confidence: number;
  recommended_action: string;
  rule_label: string;
  matches_rule_label: boolean;
}

interface ExpiryDemoResponse {
  available: boolean;
  model: string;
  holdout_accuracy: number;
  majority_baseline_accuracy: number;
  disclaimer: string;
  items: ExpiryItemPrediction[];
}

/** Trained expiry proxy model run on sample inventory items, clearly labelled as a demo. */
export const ExpiryModelPanel: React.FC = () => {
  const [data, setData] = useState<ExpiryDemoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<ExpiryDemoResponse>(API_ENDPOINTS.ai.demoExpiry)
      .then(setData)
      .catch(() => setError('Could not load model predictions. Is the backend running?'));
  }, []);

  return (
    <div className="rounded-2xl border border-amber-200 bg-white shadow-soft">
      <div className="border-b border-amber-100 bg-amber-50/70 px-5 py-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
          <ShieldAlert className="h-4 w-4" />
          Trained expiry model: sample items (demo)
        </div>
        <p className="mt-1 text-xs text-amber-900/80">
          {data?.disclaimer ||
            'Demo only. This model reproduces a rule-based proxy label, not observed expiry outcomes.'}
        </p>
        {data && (
          <p className="mt-1 text-xs text-amber-900/80">
            Accuracy on held-out data: {(data.holdout_accuracy * 100).toFixed(0)}% (majority-class baseline{' '}
            {(data.majority_baseline_accuracy * 100).toFixed(0)}%).
          </p>
        )}
      </div>

      {error && <p className="px-5 py-4 text-sm text-red-700">{error}</p>}
      {!error && !data && <p className="px-5 py-4 text-sm text-slate-500">Running the model…</p>}
      {data && !data.available && (
        <p className="px-5 py-4 text-sm text-slate-600">The expiry model file is not installed on the server.</p>
      )}

      {data?.available && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-100 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Predicted risk</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Sample label</th>
                <th className="px-4 py-3">Suggested action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200/70">
              {data.items.map((item) => (
                <tr key={item.id} className="hover:bg-amber-50/40">
                  <td className="px-4 py-3 font-medium text-slate-850">{item.product_name}</td>
                  <td className="px-4 py-3 text-slate-600">{item.product_category}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{item.predicted_risk}</td>
                  <td className="px-4 py-3 text-slate-600">{Math.round(item.confidence * 100)}%</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {item.rule_label.replace(/_proxy|_/g, ' ').trim()}
                    {item.matches_rule_label ? ' ✓' : ''}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{item.recommended_action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
