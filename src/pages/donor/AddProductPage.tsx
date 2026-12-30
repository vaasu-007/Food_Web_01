import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductForm } from '../../components/inventory/ProductForm';

export const AddProductPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Add Product</h1>
        <p className="text-xs text-slate-500">
          Log a new food batch with storage and expiry metadata for AI risk monitoring.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft">
        <ProductForm
          onSuccess={() => navigate('/donor/inventory')}
          onCancel={() => navigate('/donor/inventory')}
        />
      </div>
    </div>
  );
};
