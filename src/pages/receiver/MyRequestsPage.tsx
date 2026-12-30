import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Users, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RequestStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';
import { EmptyState } from '../../components/common/EmptyState';

export const MyRequestsPage: React.FC<{ initialTab?: 'All' | RequestStatus }> = ({
  initialTab = 'All',
}) => {
  const { requests } = useApp();
  const [tab, setTab] = useState<'All' | RequestStatus>(initialTab);
  const navigate = useNavigate();

  const filtered = requests.filter((r) => tab === 'All' || r.status === tab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          {initialTab === 'Approved' ? 'Approved Donations' : 'My Donation Requests'}
        </h1>
        <p className="text-xs text-slate-500">
          Track status updates from donors and proceed to pickup coordination.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Pending', 'Approved', 'Rejected', 'Completed'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t
                ? 'bg-forest-800 text-white'
                : 'border border-[#E2DDD2] bg-white text-slate-700 hover:bg-cream-100'
            }`}
          >
            {t} ({t === 'All' ? requests.length : requests.filter((r) => r.status === t).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="Browse available food donations to submit a new request."
          action={
            <button
              type="button"
              onClick={() => navigate('/receiver/donations')}
              className="rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white"
            >
              Browse Donations
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FoodImage
                    src={req.foodImage}
                    alt={req.foodName}
                    className="h-14 w-14 rounded-xl shrink-0"
                  />
                  <div>
                    <p className="font-mono text-[11px] text-slate-400">{req.id}</p>
                    <h3 className="font-display text-base font-semibold text-slate-850">
                      {req.foodName}
                    </h3>
                    <p className="text-xs font-medium text-forest-800">{req.donorName}</p>
                  </div>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-cream-50 p-3 text-xs">
                <p className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-forest-700" />
                  <span className="truncate">{req.pickupLocation}</span>
                </p>
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-forest-700" />
                  {req.collectionDateTime}
                </p>
                <p className="font-semibold text-slate-850">
                  Qty: {req.requiredQuantity} {req.unit}
                </p>
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Users className="h-3.5 w-3.5 text-forest-700" />
                  {req.beneficiariesCount} beneficiaries
                </p>
              </div>

              {req.rejectionReason && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  <strong>Reason:</strong> {req.rejectionReason}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/receiver/tracking')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                >
                  <Truck className="h-3.5 w-3.5" />
                  Track Collection
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
