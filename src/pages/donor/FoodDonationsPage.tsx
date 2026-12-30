import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ShieldCheck, AlertCircle, Plus, HeartHandshake } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FoodCategory, StorageType } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';
import { FOOD_IMAGES } from '../../data/mockData';
import { DonationListing } from '../../types';

interface DonationFormValues {
  foodName: string;
  category: FoodCategory;
  description: string;
  quantity: number;
  unit: string;
  preparationDate: string;
  useByDeadline: string;
  storageCondition: StorageType;
  foodTemperature: string;
  pickupLocation: string;
  availableCollectionTime: string;
  imageUrl: string;
  hygieneChecked: boolean;
  unopenedOrSafe: boolean;
}

export const FoodDonationsPage: React.FC = () => {
  const { donations, categories, currentUser, createDonation } = useApp();
  const [showForm, setShowForm] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<DonationFormValues>({
    defaultValues: {
      category: 'Fresh Produce',
      unit: 'kg',
      preparationDate: '2026-12-30',
      useByDeadline: '2027-01-01 18:00',
      storageCondition: 'Refrigerated',
      foodTemperature: '4°C',
      pickupLocation: currentUser?.address
        ? `${currentUser.address}, ${currentUser.city}`
        : '42 MG Road, Indiranagar, Bengaluru',
      availableCollectionTime: 'Today, 2:00 PM – 6:30 PM',
      imageUrl: FOOD_IMAGES.produce,
      hygieneChecked: false,
      unopenedOrSafe: false,
    },
  });

  const hygieneChecked = watch('hygieneChecked');
  const unopenedOrSafe = watch('unopenedOrSafe');
  const isSafetyEligible = Boolean(hygieneChecked && unopenedOrSafe);

  const onSubmit = (values: DonationFormValues) => {
    if (!isSafetyEligible) return;
    createDonation({
      foodName: values.foodName,
      category: values.category,
      description: values.description,
      quantity: Number(values.quantity),
      unit: values.unit,
      preparationDate: values.preparationDate,
      useByDeadline: values.useByDeadline,
      storageCondition: values.storageCondition,
      foodTemperature: values.foodTemperature,
      pickupLocation: values.pickupLocation,
      city: currentUser?.city || 'Bengaluru',
      availableCollectionTime: values.availableCollectionTime,
      imageUrl: values.imageUrl,
      safetyEligible: true,
      safetyNotes: `Stored at ${values.foodTemperature} (${values.storageCondition}); donor safety checklist passed.`,
    });
    reset();
  };

  const columns: Column<DonationListing>[] = [
    {
      key: 'id',
      header: 'Donation ID',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-600">{r.id}</span>,
    },
    {
      key: 'foodName',
      header: 'Food Name',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <FoodImage src={r.imageUrl} alt={r.foodName} className="h-9 w-9 rounded-lg shrink-0" />
          <span className="font-semibold text-slate-850">{r.foodName}</span>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (r) => (
        <span className="font-medium text-slate-800">
          {r.quantity} {r.unit}
        </span>
      ),
    },
    {
      key: 'useByDeadline',
      header: 'Deadline',
      render: (r) => <span className="text-xs text-slate-600">{r.useByDeadline}</span>,
    },
    {
      key: 'receiverName',
      header: 'Receiver',
      render: (r) => (
        <span className="text-xs text-slate-600">{r.receiverName || 'Open Marketplace'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">
            Food Donation Management
          </h1>
          <p className="text-xs text-slate-500">
            Publish safety-verified surplus food listings for local NGOs to request.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Hide Listing Form' : 'New Donation Listing'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft"
        >
          <div className="flex items-center gap-2 border-b border-cream-200 pb-3">
            <HeartHandshake className="h-5 w-5 text-forest-700" />
            <h2 className="font-display text-base font-semibold text-slate-850">
              Create Surplus Food Donation Listing
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Food Name *</label>
              <input
                type="text"
                placeholder="e.g. Fresh Vegetable Curry & Rice"
                {...register('foodName', { required: 'Food name is required' })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
              {errors.foodName && (
                <p className="mt-1 text-xs text-red-600">{errors.foodName.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Food Category *
              </label>
              <select
                {...register('category')}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Quantity *
                </label>
                <input
                  type="number"
                  {...register('quantity', { required: 'Required', min: 1 })}
                  className="w-full rounded-xl border border-[#E2DDD2] px-3 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Unit *</label>
                <select
                  {...register('unit')}
                  className="w-full rounded-xl border border-[#E2DDD2] px-3 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
                >
                  <option value="kg">kg</option>
                  <option value="portions">portions</option>
                  <option value="loaves">loaves</option>
                  <option value="crates">crates</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Preparation Date *
              </label>
              <input
                type="date"
                {...register('preparationDate', { required: true })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Use-by Deadline *
              </label>
              <input
                type="text"
                {...register('useByDeadline', { required: true })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Storage Condition *
              </label>
              <select
                {...register('storageCondition')}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              >
                <option value="Refrigerated">Refrigerated</option>
                <option value="Frozen">Frozen</option>
                <option value="Ambient">Ambient</option>
                <option value="Dry Pantry">Dry Pantry</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Food Temperature *
              </label>
              <input
                type="text"
                {...register('foodTemperature', { required: true })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pickup Location *
              </label>
              <input
                type="text"
                {...register('pickupLocation', { required: true })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Available Collection Time *
              </label>
              <input
                type="text"
                {...register('availableCollectionTime', { required: true })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Food Description *
              </label>
              <textarea
                rows={2}
                placeholder="Describe packaging, allergens, or serving notes..."
                {...register('description', { required: 'Description is required' })}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Food Image URL
              </label>
              <input
                type="url"
                {...register('imageUrl')}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Food Safety Eligibility Gate */}
          <div
            className={`rounded-2xl border p-4 ${
              isSafetyEligible
                ? 'border-forest-300 bg-forest-50'
                : 'border-amber-200 bg-amber-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold">
                {isSafetyEligible ? (
                  <ShieldCheck className="h-4 w-4 text-forest-700" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-700" />
                )}
                <span>
                  Food Safety Eligibility Status:{' '}
                  {isSafetyEligible ? 'ELIGIBLE TO PUBLISH' : 'VERIFICATION REQUIRED'}
                </span>
              </div>
              <StatusBadge status={isSafetyEligible ? 'Eligible' : 'Pending'} />
            </div>

            <div className="mt-3 flex flex-col gap-2 text-xs text-slate-700 sm:flex-row sm:gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('hygieneChecked')}
                  className="h-4 w-4 rounded accent-forest-700"
                />
                <span>Stored at safe temperature & handled hygienically</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('unopenedOrSafe')}
                  className="h-4 w-4 rounded accent-forest-700"
                />
                <span>Unserved / sealed & within safe use-by window</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!isSafetyEligible}
              className="rounded-xl bg-forest-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-900 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Publish Donation Listing
            </button>
          </div>
        </form>
      )}

      <div>
        <h3 className="mb-3 font-display text-base font-semibold text-slate-850">
          Published Donation Listings
        </h3>
        <DataTable data={donations} columns={columns} keyExtractor={(r) => r.id} />
      </div>
    </div>
  );
};
