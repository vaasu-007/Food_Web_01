import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  MapPin,
  Clock,
  Thermometer,
  ShieldCheck,
  Building2,
  Calendar,
  Package,
} from 'lucide-react';
import { DonationListing } from '../../types';
import { Modal } from '../common/Modal';
import { FoodImage } from '../common/FoodImage';
import { StatusBadge } from '../common/StatusBadge';
import { useApp } from '../../context/AppContext';

interface DonationDetailsProps {
  donation: DonationListing | null;
  isOpen: boolean;
  onClose: () => void;
  initialShowRequestForm?: boolean;
}

interface RequestFormValues {
  requiredQuantity: number;
  beneficiariesCount: number;
  collectionDateTime: string;
  contactDetails: string;
  notes: string;
}

export const DonationDetails: React.FC<DonationDetailsProps> = ({
  donation,
  isOpen,
  onClose,
  initialShowRequestForm = false,
}) => {
  const { currentUser, requestDonation } = useApp();
  const [showForm, setShowForm] = useState(initialShowRequestForm);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RequestFormValues>({
    defaultValues: {
      requiredQuantity: donation?.quantity || 10,
      beneficiariesCount: 30,
      collectionDateTime: '2026-12-30 16:30',
      contactDetails: currentUser ? `${currentUser.name} (${currentUser.phone})` : '',
      notes: '',
    },
  });

  if (!donation) return null;

  const onSubmit = async (values: RequestFormValues) => {
    requestDonation(donation.id, {
      requiredQuantity: Number(values.requiredQuantity),
      beneficiariesCount: Number(values.beneficiariesCount),
      collectionDateTime: values.collectionDateTime,
      contactDetails: values.contactDetails,
      notes: values.notes,
    });
    reset();
    setShowForm(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setShowForm(false);
        onClose();
      }}
      title={donation.foodName}
      subtitle={`Listing ID: ${donation.id} • ${donation.category}`}
      size="lg"
    >
      <div className="space-y-5">
        <div className="relative h-56 w-full overflow-hidden rounded-2xl">
          <FoodImage src={donation.imageUrl} alt={donation.foodName} className="h-full w-full" />
          <div className="absolute right-3 top-3">
            <StatusBadge status={donation.status} size="md" />
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-600">{donation.description}</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-cream-200 bg-cream-50 p-3.5 text-xs">
            <p className="font-semibold text-slate-500">Donor Organization</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-850">
              <Building2 className="h-4 w-4 text-forest-700" />
              {donation.donorName}
            </p>
            <p className="mt-0.5 text-slate-500">{donation.donorType}</p>
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-50 p-3.5 text-xs">
            <p className="font-semibold text-slate-500">Available Quantity</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-850">
              <Package className="h-4 w-4 text-forest-700" />
              {donation.quantity} {donation.unit}
            </p>
            <p className="mt-0.5 text-slate-500">Prepared on {donation.preparationDate}</p>
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-50 p-3.5 text-xs">
            <p className="font-semibold text-slate-500">Pickup Location & Window</p>
            <p className="mt-1 flex items-center gap-1.5 font-medium text-slate-800">
              <MapPin className="h-4 w-4 shrink-0 text-forest-700" />
              {donation.pickupLocation}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              {donation.availableCollectionTime}
            </p>
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream-50 p-3.5 text-xs">
            <p className="font-semibold text-slate-500">Storage & Deadline</p>
            <p className="mt-1 flex items-center gap-1.5 font-medium text-slate-800">
              <Thermometer className="h-4 w-4 text-forest-700" />
              {donation.storageCondition} ({donation.foodTemperature})
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-amber-700 font-medium">
              <Clock className="h-3.5 w-3.5" />
              Use-by: {donation.useByDeadline}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-forest-200 bg-forest-50 p-3.5 text-xs text-forest-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
          <div>
            <p className="font-semibold">Food Safety & Collection Notes</p>
            <p className="mt-0.5 text-forest-800">{donation.safetyNotes}</p>
          </div>
        </div>

        {!showForm ? (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E2DDD2] px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-cream-100"
            >
              Close
            </button>
            {donation.status === 'Available' && currentUser?.role === 'receiver' && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="rounded-xl bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
              >
                Request Donation
              </button>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-2xl border border-forest-200 bg-cream-50 p-4"
          >
            <h4 className="font-display text-sm font-semibold text-forest-900">
              Submit Collection Request
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Required Quantity ({donation.unit})
                </label>
                <input
                  type="number"
                  {...register('requiredQuantity', {
                    required: 'Quantity is required',
                    min: { value: 1, message: 'Must be at least 1' },
                    max: {
                      value: donation.quantity,
                      message: `Cannot exceed ${donation.quantity}`,
                    },
                  })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
                />
                {errors.requiredQuantity && (
                  <p className="mt-1 text-xs text-red-600">{errors.requiredQuantity.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Number of Beneficiaries
                </label>
                <input
                  type="number"
                  {...register('beneficiariesCount', {
                    required: 'Required',
                    min: { value: 1, message: 'Must be at least 1' },
                  })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Collection Date & Time
                </label>
                <input
                  type="text"
                  placeholder="YYYY-MM-DD HH:MM"
                  {...register('collectionDateTime', { required: 'Collection time is required' })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Contact Details
                </label>
                <input
                  type="text"
                  {...register('contactDetails', { required: 'Contact details required' })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Additional Notes
              </label>
              <textarea
                rows={2}
                placeholder="Transport vehicle details, insulated containers, etc."
                {...register('notes')}
                className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-[#E2DDD2] bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-forest-800 px-5 py-2 text-xs font-semibold text-white hover:bg-forest-900"
              >
                Confirm Request
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
