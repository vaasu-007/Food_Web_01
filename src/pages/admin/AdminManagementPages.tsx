import React, { useState } from 'react';
import { CheckCircle2, Ban, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { User, DonationListing, DonationRequest, FoodCategory } from '../../types';

export const AdminUsersPage: React.FC<{ roleFilter?: 'donor' | 'receiver' }> = ({
  roleFilter,
}) => {
  const { users, updateUserStatus } = useApp();

  const filtered = roleFilter ? users.filter((u) => u.role === roleFilter) : users;
  const title =
    roleFilter === 'donor'
      ? 'Businesses & Donors'
      : roleFilter === 'receiver'
      ? 'NGOs & Receivers'
      : 'All Registered Users';

  const columns: Column<User>[] = [
    {
      key: 'organizationName',
      header: 'Organization',
      sortable: true,
      sortValue: (r) => r.organizationName,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-850">{r.organizationName}</p>
          <p className="text-xs text-slate-500">{r.organizationType}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'Contact Person',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-slate-800">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (r) => <span className="text-xs font-semibold uppercase text-forest-800">{r.role}</span>,
    },
    {
      key: 'city',
      header: 'City',
      render: (r) => <span className="text-xs text-slate-600">{r.city}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.role === 'admin' ? (
          <span className="text-xs text-slate-400">Protected</span>
        ) : (
          <div className="flex items-center gap-2">
            {r.status !== 'verified' && (
              <button
                type="button"
                onClick={() => updateUserStatus(r.id, 'verified')}
                className="inline-flex items-center gap-1 rounded-lg bg-forest-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-900"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verify
              </button>
            )}
            {r.status !== 'suspended' && (
              <button
                type="button"
                onClick={() => updateUserStatus(r.id, 'suspended')}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Ban className="h-3.5 w-3.5" />
                Suspend
              </button>
            )}
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">{title}</h1>
        <p className="text-xs text-slate-500">
          Verify credentials, approve onboarding, or suspend non-compliant accounts.
        </p>
      </div>
      <DataTable data={filtered} columns={columns} keyExtractor={(r) => r.id} />
    </div>
  );
};

export const AdminDonationsPage: React.FC = () => {
  const { donations } = useApp();
  const columns: Column<DonationListing>[] = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    {
      key: 'foodName',
      header: 'Food Item',
      render: (r) => <span className="font-semibold text-slate-850">{r.foodName}</span>,
    },
    { key: 'donorName', header: 'Donor', render: (r) => <span className="text-xs">{r.donorName}</span> },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (r) => (
        <span className="text-xs font-medium">
          {r.quantity} {r.unit}
        </span>
      ),
    },
    { key: 'city', header: 'City', render: (r) => <span className="text-xs">{r.city}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Monitor Donations</h1>
        <p className="text-xs text-slate-500">Platform-wide donation listings and safety status.</p>
      </div>
      <DataTable data={donations} columns={columns} keyExtractor={(r) => r.id} />
    </div>
  );
};

export const AdminRequestsPage: React.FC = () => {
  const { requests } = useApp();
  const columns: Column<DonationRequest>[] = [
    { key: 'id', header: 'Request ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    {
      key: 'foodName',
      header: 'Food Item',
      render: (r) => <span className="font-semibold text-slate-850">{r.foodName}</span>,
    },
    {
      key: 'receiverName',
      header: 'NGO Receiver',
      render: (r) => <span className="text-xs">{r.receiverName}</span>,
    },
    {
      key: 'donorName',
      header: 'Donor',
      render: (r) => <span className="text-xs">{r.donorName}</span>,
    },
    {
      key: 'requiredQuantity',
      header: 'Qty',
      render: (r) => (
        <span className="text-xs">
          {r.requiredQuantity} {r.unit}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Donation Requests</h1>
        <p className="text-xs text-slate-500">Track all NGO pickup requests across the platform.</p>
      </div>
      <DataTable data={requests} columns={columns} keyExtractor={(r) => r.id} />
    </div>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const { categories, addCategory } = useApp();
  const [newCat, setNewCat] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    addCategory(newCat.trim() as FoodCategory);
    setNewCat('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Food Categories</h1>
        <p className="text-xs text-slate-500">Manage supported inventory and donation food categories.</p>
      </div>

      <form onSubmit={handleAdd} className="flex max-w-md gap-2">
        <input
          type="text"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="Add category name..."
          className="flex-1 rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat}
            className="flex items-center justify-between rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-soft"
          >
            <span className="font-semibold text-slate-850">{cat}</span>
            <StatusBadge status="Active" />
          </div>
        ))}
      </div>
    </div>
  );
};
