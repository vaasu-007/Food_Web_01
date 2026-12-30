import React from 'react';
import { CheckCircle2, Circle, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';

export const CollectionTrackingPage: React.FC = () => {
  const { requests, confirmCompleted } = useApp();

  const activeRequests = requests.filter((r) => r.status !== 'Rejected');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Collection Tracking</h1>
        <p className="text-xs text-slate-500">
          Real-time pickup status timeline from request submission to confirmed collection.
        </p>
      </div>

      <div className="space-y-5">
        {activeRequests.map((req) => {
          const steps = [
            { label: 'Request Submitted', done: true },
            {
              label: 'Donor Approved',
              done: req.status === 'Approved' || req.status === 'Completed',
            },
            {
              label: 'Pickup Scheduled',
              done: Boolean(req.pickupConfirmed) || req.status === 'Completed',
            },
            {
              label: 'Collection Confirmed',
              done: req.status === 'Completed' || Boolean(req.collectionConfirmed),
            },
          ];

          return (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-200 pb-4">
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={req.foodImage}
                    alt={req.foodName}
                    className="h-12 w-12 rounded-xl shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-850">
                      {req.foodName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {req.donorName} • {req.requiredQuantity} {req.unit} • Pickup:{' '}
                      {req.collectionDateTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={req.status} />
                  {req.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => confirmCompleted(req.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                    >
                      <Truck className="h-3.5 w-3.5" />
                      Confirm Collected
                    </button>
                  )}
                </div>
              </div>

              {/* 4-Step Visual Timeline */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                {steps.map((step, idx) => (
                  <div key={step.label} className="relative flex items-center gap-3 sm:flex-col sm:text-center">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                        step.done
                          ? 'border-forest-600 bg-forest-600 text-white'
                          : 'border-cream-300 bg-cream-100 text-slate-400'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          step.done ? 'text-forest-900' : 'text-slate-400'
                        }`}
                      >
                        Step {idx + 1}: {step.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
