import React from 'react';
import { MapPin, Clock, Package, ShieldCheck, Building2, ArrowRight } from 'lucide-react';
import { DonationListing } from '../../types';
import { FoodImage } from '../common/FoodImage';
import { StatusBadge } from '../common/StatusBadge';

interface DonationCardProps {
  donation: DonationListing;
  onViewDetails: (donation: DonationListing) => void;
  onRequest?: (donation: DonationListing) => void;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  onViewDetails,
  onRequest,
}) => {
  const isAvailable = donation.status === 'Available';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative h-48 w-full overflow-hidden bg-cream-100">
        <FoodImage
          src={donation.imageUrl}
          alt={donation.foodName}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-forest-900 shadow-xs">
            {donation.category}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={donation.status} />
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1 rounded-lg bg-forest-900/80 px-2.5 py-1 text-xs font-semibold backdrop-blur-xs">
            <Package className="h-3.5 w-3.5 text-forest-300" />
            {donation.quantity} {donation.unit}
          </span>
          {donation.safetyEligible && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/90 px-2 py-1 text-[11px] font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Safety Verified
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-semibold text-slate-850 line-clamp-1">
          {donation.foodName}
        </h3>

        <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
          <p className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-forest-700" />
            <span className="truncate font-medium text-slate-700">{donation.donorName}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-forest-700" />
            <span className="truncate">{donation.pickupLocation}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>Use by: {donation.useByDeadline}</span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-cream-100 px-3 py-2 text-[11px] text-slate-600">
          <span>Storage: {donation.storageCondition}</span>
          <span className="font-semibold text-forest-800">{donation.foodTemperature}</span>
        </div>

        <div className="mt-4 flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onViewDetails(donation)}
            className="flex-1 rounded-xl border border-[#E2DDD2] bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-cream-100"
          >
            View Details
          </button>
          {onRequest && (
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onRequest(donation)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-forest-800 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {isAvailable ? 'Request Donation' : donation.status}
              {isAvailable && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
