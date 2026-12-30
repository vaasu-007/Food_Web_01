import React from 'react';
import { useApp } from '../../context/AppContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DonationRequest } from '../../types';

export const DonationHistoryPage: React.FC = () => {
  const { requests } = useApp();

  const columns: Column<DonationRequest>[] = [
    {
      key: 'donationId',
      header: 'Donation ID',
      render: (r) => <span className="font-mono text-xs font-semibold text-slate-600">{r.donationId}</span>,
    },
    {
      key: 'foodName',
      header: 'Food Name',
      sortable: true,
      sortValue: (r) => r.foodName,
      render: (r) => <span className="font-semibold text-slate-850">{r.foodName}</span>,
    },
    {
      key: 'requiredQuantity',
      header: 'Qty Requested',
      render: (r) => (
        <span className="text-xs text-slate-700">
          {r.requiredQuantity} {r.unit}
        </span>
      ),
    },
    {
      key: 'receivedQuantity',
      header: 'Qty Received',
      render: (r) => (
        <span className="text-xs font-semibold text-forest-800">
          {r.status === 'Completed' ? `${r.requiredQuantity} ${r.unit}` : '—'}
        </span>
      ),
    },
    {
      key: 'donorName',
      header: 'Donor',
      render: (r) => <span className="text-xs text-slate-600">{r.donorName}</span>,
    },
    {
      key: 'collectionDateTime',
      header: 'Collection Date',
      render: (r) => <span className="text-xs text-slate-600">{r.collectionDateTime}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Donation History</h1>
        <p className="text-xs text-slate-500">
          Complete log of past and ongoing food redistribution requests.
        </p>
      </div>
      <DataTable data={requests} columns={columns} keyExtractor={(r) => r.id} />
    </div>
  );
};
