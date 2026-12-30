import React from 'react';
import { useForm } from 'react-hook-form';
import { FoodCategory, InventoryItem, StorageType } from '../../types';
import { useApp } from '../../context/AppContext';

interface ProductFormProps {
  initialData?: InventoryItem;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface ProductFormValues {
  productName: string;
  category: FoodCategory;
  productId: string;
  batchId: string;
  quantity: number;
  unit: string;
  purchaseDate: string;
  manufacturingDate: string;
  expiryDate: string;
  storageType: StorageType;
  storageTemperature: string;
  supplier: string;
  avgDailyConsumption: number;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSuccess,
  onCancel,
}) => {
  const { categories, addInventoryItem, updateInventoryItem } = useApp();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: initialData
      ? {
          productName: initialData.productName,
          category: initialData.category,
          productId: initialData.productId,
          batchId: initialData.batchId,
          quantity: initialData.quantity,
          unit: initialData.unit,
          purchaseDate: initialData.purchaseDate,
          manufacturingDate: initialData.manufacturingDate,
          expiryDate: initialData.expiryDate,
          storageType: initialData.storageType,
          storageTemperature: initialData.storageTemperature,
          supplier: initialData.supplier,
          avgDailyConsumption: initialData.avgDailyConsumption,
        }
      : {
          category: 'Fresh Produce',
          productId: `PRD-${Math.floor(1050 + Math.random() * 900)}`,
          batchId: `BCH-2612-${String.fromCharCode(65 + Math.floor(Math.random() * 20))}`,
          unit: 'kg',
          purchaseDate: '2026-12-30',
          manufacturingDate: '2026-12-29',
          expiryDate: '2027-01-05',
          storageType: 'Refrigerated',
          storageTemperature: '4°C',
          avgDailyConsumption: 8,
        },
  });

  const onSubmit = (values: ProductFormValues) => {
    const payload = {
      ...values,
      quantity: Number(values.quantity),
      avgDailyConsumption: Number(values.avgDailyConsumption),
    };
    if (initialData) {
      updateInventoryItem(initialData.id, payload);
    } else {
      addInventoryItem(payload);
      reset();
    }
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Product Name *</label>
          <input
            type="text"
            placeholder="e.g. Organic Romaine Lettuce"
            {...register('productName', { required: 'Product name is required' })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
          {errors.productName && (
            <p className="mt-1 text-xs text-red-600">{errors.productName.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Category *</label>
          <select
            {...register('category', { required: true })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Product ID *</label>
          <input
            type="text"
            {...register('productId', { required: 'Product ID is required' })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Batch ID *</label>
          <input
            type="text"
            {...register('batchId', { required: 'Batch ID is required' })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Quantity *</label>
          <input
            type="number"
            {...register('quantity', {
              required: 'Quantity required',
              min: { value: 0, message: 'Cannot be negative' },
            })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
          {errors.quantity && (
            <p className="mt-1 text-xs text-red-600">{errors.quantity.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Unit *</label>
          <select
            {...register('unit')}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          >
            <option value="kg">kg</option>
            <option value="liters">liters</option>
            <option value="loaves">loaves</option>
            <option value="tubs">tubs</option>
            <option value="bottles">bottles</option>
            <option value="portions">portions</option>
            <option value="crates">crates</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Purchase Date *</label>
          <input
            type="date"
            {...register('purchaseDate', { required: true })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Manufacturing Date *
          </label>
          <input
            type="date"
            {...register('manufacturingDate', { required: true })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Expiry Date *</label>
          <input
            type="date"
            {...register('expiryDate', { required: true })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Storage Type *</label>
          <select
            {...register('storageType')}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          >
            <option value="Refrigerated">Refrigerated</option>
            <option value="Frozen">Frozen</option>
            <option value="Dry Pantry">Dry Pantry</option>
            <option value="Ambient">Ambient</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Storage Temperature *
          </label>
          <input
            type="text"
            placeholder="e.g. 4°C"
            {...register('storageTemperature', { required: 'Temperature required' })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Supplier *</label>
          <input
            type="text"
            placeholder="e.g. Nilgiri Fresh Farms"
            {...register('supplier', { required: 'Supplier is required' })}
            className="w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-cream-200 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#E2DDD2] px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-cream-100"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="rounded-xl bg-forest-800 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-900"
        >
          {initialData ? 'Save Changes' : 'Add Product to Inventory'}
        </button>
      </div>
    </form>
  );
};
