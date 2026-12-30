import React from 'react';
import { Download, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ReportsPage: React.FC = () => {
  const { addToast, inventory, donations, requests } = useApp();

  const reports = [
    {
      title: 'Monthly Food Waste & Redistribution Summary',
      desc: 'Aggregated food saved, donated quantities, and category breakdown (Demo).',
      filename: 'foodweb-monthly-impact.json',
      data: { generatedAt: '2026-12-30', totalDonations: donations.length, totalRequests: requests.length },
    },
    {
      title: 'Inventory Batch & Expiry Risk Audit',
      desc: 'Full snapshot of active batches, storage temperatures, and predicted surplus.',
      filename: 'foodweb-inventory-audit.json',
      data: inventory,
    },
    {
      title: 'NGO Collection & Beneficiary Impact Log',
      desc: 'Completed pickups, beneficiary counts, and donor-receiver handovers.',
      filename: 'foodweb-collection-log.json',
      data: requests,
    },
  ];

  const handleDownload = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Report Exported', description: `${filename} downloaded.`, variant: 'success' });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">System Reports</h1>
        <p className="text-xs text-slate-500">
          Generate and download structured demo reports for compliance and sustainability reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {reports.map((rep) => (
          <div
            key={rep.title}
            className="flex flex-col justify-between rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold text-slate-850">
                {rep.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rep.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(rep.filename, rep.data)}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-900"
            >
              <Download className="h-4 w-4" />
              Download JSON
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
