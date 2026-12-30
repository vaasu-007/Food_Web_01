import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { DonationListing } from '../../types';
import { DonationCard } from '../../components/donations/DonationCard';
import { DonationDetails } from '../../components/donations/DonationDetails';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { EmptyState } from '../../components/common/EmptyState';

export const AvailableDonationsPage: React.FC<{ title?: string }> = ({
  title = 'Donation Marketplace',
}) => {
  const { donations, categories } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [minQty, setMinQty] = useState('0');
  const [sortBy, setSortBy] = useState<'deadline' | 'quantity'>('deadline');

  const [selectedDonation, setSelectedDonation] = useState<DonationListing | null>(null);
  const [openWithForm, setOpenWithForm] = useState(false);

  const cities = Array.from(new Set(donations.map((d) => d.city)));

  const filtered = useMemo(() => {
    return donations
      .filter((d) => {
        const matchesSearch =
          d.foodName.toLowerCase().includes(search.toLowerCase()) ||
          d.donorName.toLowerCase().includes(search.toLowerCase()) ||
          d.pickupLocation.toLowerCase().includes(search.toLowerCase());
        const matchesCat = categoryFilter === 'All' || d.category === categoryFilter;
        const matchesCity = cityFilter === 'All' || d.city === cityFilter;
        const matchesQty = d.quantity >= Number(minQty);
        return matchesSearch && matchesCat && matchesCity && matchesQty;
      })
      .sort((a, b) =>
        sortBy === 'deadline'
          ? a.useByDeadline.localeCompare(b.useByDeadline)
          : b.quantity - a.quantity
      );
  }, [donations, search, categoryFilter, cityFilter, minQty, sortBy]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">{title}</h1>
        <p className="text-xs text-slate-500">
          Fresh surplus food from verified kitchens, hotels, and markets ready for collection.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-soft">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search food, donor, or location..."
          className="w-full sm:w-64"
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
          label="City:"
          value={cityFilter}
          onChange={setCityFilter}
          options={[
            { label: 'All Cities', value: 'All' },
            ...cities.map((c) => ({ label: c, value: c })),
          ]}
        />
        <FilterDropdown
          label="Min Qty:"
          value={minQty}
          onChange={setMinQty}
          options={[
            { label: 'Any Quantity', value: '0' },
            { label: '20+ units', value: '20' },
            { label: '30+ units', value: '30' },
          ]}
        />
        <FilterDropdown
          label="Sort:"
          value={sortBy}
          onChange={(v) => setSortBy(v as 'deadline' | 'quantity')}
          options={[
            { label: 'Earliest Deadline', value: 'deadline' },
            { label: 'Highest Quantity', value: 'quantity' },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No donations match your filters"
          description="Try broadening your city, category, or quantity filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((donation) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              onViewDetails={(d) => {
                setOpenWithForm(false);
                setSelectedDonation(d);
              }}
              onRequest={(d) => {
                setOpenWithForm(true);
                setSelectedDonation(d);
              }}
            />
          ))}
        </div>
      )}

      <DonationDetails
        donation={selectedDonation}
        isOpen={!!selectedDonation}
        onClose={() => setSelectedDonation(null)}
        initialShowRequestForm={openWithForm}
      />
    </div>
  );
};
