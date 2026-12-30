import React, { useState } from 'react';
import { Save, Lock, Bell } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { currentUser, updateProfile, addToast } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [orgName, setOrgName] = useState(currentUser?.organizationName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [city, setCity] = useState(currentUser?.city || '');

  const [expiryAlerts, setExpiryAlerts] = useState(true);
  const [donationAlerts, setDonationAlerts] = useState(true);

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, organizationName: orgName, phone, address, city });
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 6) {
      addToast({ title: 'Password must be at least 6 characters', variant: 'warning' });
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    addToast({ title: 'Password Updated (Demo)', variant: 'success' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Profile & Settings</h1>
        <p className="text-xs text-slate-500">
          Manage your personal details, organization profile, security, and alert preferences.
        </p>
      </div>

      {/* Personal & Organization Profile */}
      <form
        onSubmit={handleProfileSave}
        className="space-y-4 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft"
      >
        <h2 className="font-display text-base font-semibold text-slate-850">
          Personal & Organization Profile
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Organization Name
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-900"
          >
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Notification Preferences */}
      <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-forest-700" />
          <h2 className="font-display text-base font-semibold text-slate-850">
            Notification Preferences
          </h2>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <label className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-3 cursor-pointer">
            <span className="text-xs font-medium text-slate-700">
              High Expiry Risk & Surplus Alerts
            </span>
            <input
              type="checkbox"
              checked={expiryAlerts}
              onChange={(e) => setExpiryAlerts(e.target.checked)}
              className="h-4 w-4 accent-forest-700"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-3 cursor-pointer">
            <span className="text-xs font-medium text-slate-700">
              Donation Requests & Pickup Status Updates
            </span>
            <input
              type="checkbox"
              checked={donationAlerts}
              onChange={(e) => setDonationAlerts(e.target.checked)}
              className="h-4 w-4 accent-forest-700"
            />
          </label>
        </div>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSave}
        className="space-y-4 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-forest-700" />
          <h2 className="font-display text-base font-semibold text-slate-850">Change Password</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Current Password
            </label>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">New Password</label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl border border-forest-800 px-5 py-2.5 text-xs font-semibold text-forest-800 hover:bg-forest-50"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
};
