import React, { useState, useMemo } from 'react';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTable, Column } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FoodImage } from '../../components/common/FoodImage';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ProductForm } from '../../components/inventory/ProductForm';
import { useApp } from '../../context/AppContext';
import { InventoryItem } from '../../types';

export const InventoryPage: React.FC = () => {
  const { inventory, categories, deleteInventoryItem } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [addOpen, setAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);

  const filtered = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.productName.toLowerCase().includes(search.toLowerCase()) ||
        item.productId.toLowerCase().includes(search.toLowerCase()) ||
        item.batchId.toLowerCase().includes(search.toLowerCase());
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [inventory, search, categoryFilter, statusFilter]);

  const columns: Column<InventoryItem>[] = [
    {
      key: 'productId',
      header: 'Product ID',
      sortable: true,
      sortValue: (r) => r.productId,
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-600">{r.productId}</span>,
    },
    {
      key: 'productName',
      header: 'Product Name',
      sortable: true,
      sortValue: (r) => r.productName,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <FoodImage src={r.thumbnail} alt={r.productName} className="h-9 w-9 rounded-lg shrink-0" />
          <span className="font-semibold text-slate-850">{r.productName}</span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      sortValue: (r) => r.category,
      render: (r) => <span className="text-xs text-slate-600">{r.category}</span>,
    },
    {
      key: 'batchId',
      header: 'Batch ID',
      render: (r) => <span className="font-mono text-xs text-slate-600">{r.batchId}</span>,
    },
    {
      key: 'quantity',
      header: 'Qty',
      sortable: true,
      sortValue: (r) => r.quantity,
      render: (r) => <span className="font-semibold text-slate-850">{r.quantity}</span>,
    },
    {
      key: 'unit',
      header: 'Unit',
      render: (r) => <span className="text-xs text-slate-500">{r.unit}</span>,
    },
    {
      key: 'purchaseDate',
      header: 'Purchase Date',
      sortable: true,
      sortValue: (r) => r.purchaseDate,
      render: (r) => <span className="text-xs text-slate-600">{r.purchaseDate}</span>,
    },
    {
      key: 'expiryDate',
      header: 'Expiry Date',
      sortable: true,
      sortValue: (r) => r.expiryDate,
      render: (r) => <span className="text-xs font-medium text-slate-700">{r.expiryDate}</span>,
    },
    {
      key: 'storageType',
      header: 'Storage',
      render: (r) => (
        <span className="text-xs text-slate-600">
          {r.storageType} ({r.storageTemperature})
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewingItem(r)}
            title="View details"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-cream-100 hover:text-forest-800"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setEditingItem(r)}
            title="Edit product"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-cream-100 hover:text-forest-800"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingItem(r)}
            title="Delete product"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">Inventory Management</h1>
          <p className="text-xs text-slate-500">
            Track product batches, storage temperatures, and expiry timelines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-900"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search product name, ID, or batch..."
          className="w-full sm:w-72"
        />
        <FilterDropdown
          label="Category:"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={[
            { label: 'All Categories', value: 'All' },
            ...categories.map((c) => ({ label: c, value: c })),
          ]}
        />
        <FilterDropdown
          label="Status:"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { label: 'All Statuses', value: 'All' },
            { label: 'Optimal', value: 'Optimal' },
            { label: 'Expiring Soon', value: 'Expiring Soon' },
            { label: 'High Risk', value: 'High Risk' },
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        emptyTitle="No inventory batches found"
        emptyDescription="Add a new product batch or clear your active filters."
      />

      {/* Add Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Inventory Product"
        size="lg"
      >
        <ProductForm onSuccess={() => setAddOpen(false)} onCancel={() => setAddOpen(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        title={`Edit ${editingItem?.productName || ''}`}
        size="lg"
      >
        {editingItem && (
          <ProductForm
            initialData={editingItem}
            onSuccess={() => setEditingItem(null)}
            onCancel={() => setEditingItem(null)}
          />
        )}
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewingItem}
        onClose={() => setViewingItem(null)}
        title={viewingItem?.productName || ''}
        subtitle={`${viewingItem?.productId} • Batch ${viewingItem?.batchId}`}
      >
        {viewingItem && (
          <div className="space-y-4">
            <FoodImage
              src={viewingItem.thumbnail}
              alt={viewingItem.productName}
              className="h-44 w-full rounded-2xl"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Category</p>
                <p className="font-semibold text-slate-850">{viewingItem.category}</p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Quantity</p>
                <p className="font-semibold text-slate-850">
                  {viewingItem.quantity} {viewingItem.unit}
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Manufacturing Date</p>
                <p className="font-semibold text-slate-850">{viewingItem.manufacturingDate}</p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Expiry Date</p>
                <p className="font-semibold text-slate-850">{viewingItem.expiryDate}</p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Storage</p>
                <p className="font-semibold text-slate-850">
                  {viewingItem.storageType} ({viewingItem.storageTemperature})
                </p>
              </div>
              <div className="rounded-xl bg-cream-50 p-3">
                <p className="text-slate-500">Supplier</p>
                <p className="font-semibold text-slate-850">{viewingItem.supplier}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={() => deletingItem && deleteInventoryItem(deletingItem.id)}
        title="Delete Inventory Batch"
        message={`Are you sure you want to remove ${deletingItem?.productName} (${deletingItem?.batchId}) from inventory?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
