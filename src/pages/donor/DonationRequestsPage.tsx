import React, { useState } from 'react';
import { CheckCircle2, XCircle, Truck, PackageCheck, Users, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RequestStatus, DonationRequest } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';

export const DonationRequestsPage: React.FC = () => {
  const { requests, approveRequest, rejectRequest, confirmPickup, confirmCompleted } = useApp();
  const [tab, setTab] = useState<'All' | RequestStatus>('All');
  const [rejecting, setRejecting] = useState<DonationRequest | null>(null);
  const [reason, setReason] = useState('');

  const filtered = requests.filter((r) => tab === 'All' || r.status === tab);

  const handleReject = () => {
    if (!rejecting) return;
    rejectRequest(rejecting.id, reason || 'Unable to accommodate pickup window');
    setRejecting(null);
    setReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Donation Requests</h1>
        <p className="text-xs text-slate-500">
          Review incoming NGO requests, approve pickups, and confirm completed handovers.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'Pending', 'Approved', 'Rejected', 'Completed'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t
                ? 'bg-forest-800 text-white shadow-sm'
                : 'border border-[#E2DDD2] bg-white text-slate-700 hover:bg-cream-100'
            }`}
          >
            {t === 'Pending' ? 'New Requests' : t} (
            {t === 'All' ? requests.length : requests.filter((r) => r.status === t).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No requests in this view"
          description="Requests from NGOs will appear here once submitted."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FoodImage
                      src={req.foodImage}
                      alt={req.foodName}
                      className="h-14 w-14 rounded-xl shrink-0"
                    />
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {req.id} • {req.donationId}
                      </span>
                      <h3 className="font-display text-base font-semibold text-slate-850">
                        {req.foodName}
                      </h3>
                      <p className="text-xs font-medium text-forest-800">{req.receiverName}</p>
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-cream-50 p-3.5 text-xs">
                  <div>
                    <p className="text-slate-500">Requested Qty</p>
                    <p className="font-semibold text-slate-850">
                      {req.requiredQuantity} {req.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Beneficiaries</p>
                    <p className="flex items-center gap-1 font-semibold text-slate-850">
                      <Users className="h-3.5 w-3.5 text-forest-700" />
                      {req.beneficiariesCount} people
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Collection Time</p>
                    <p className="flex items-center gap-1 font-semibold text-slate-850">
                      <Clock className="h-3.5 w-3.5 text-forest-700" />
                      {req.collectionDateTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Contact</p>
                    <p className="truncate font-medium text-slate-700">{req.contactDetails}</p>
                  </div>
                </div>

                {req.notes && (
                  <p className="mt-3 text-xs text-slate-600">
                    <strong>Notes:</strong> {req.notes}
                  </p>
                )}
                {req.rejectionReason && (
                  <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    <strong>Rejection reason:</strong> {req.rejectionReason}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-cream-200 pt-3">
                {req.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setRejecting(req)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => approveRequest(req.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept Request
                    </button>
                  </>
                )}

                {req.status === 'Approved' && !req.pickupConfirmed && (
                  <button
                    type="button"
                    onClick={() => confirmPickup(req.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Confirm Pickup Ready
                  </button>
                )}

                {req.status === 'Approved' && req.pickupConfirmed && (
                  <button
                    type="button"
                    onClick={() => confirmCompleted(req.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900"
                  >
                    <PackageCheck className="h-3.5 w-3.5" />
                    Confirm Completed Donation
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      <Modal
        isOpen={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject Donation Request"
        subtitle={`Provide a reason for declining ${rejecting?.receiverName || ''}`}
        size="sm"
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Batch already allocated or kitchen closed during requested window."
            className="w-full rounded-xl border border-[#E2DDD2] p-3 text-sm focus:border-forest-600 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejecting(null)}
              className="rounded-xl border border-[#E2DDD2] px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReject}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
