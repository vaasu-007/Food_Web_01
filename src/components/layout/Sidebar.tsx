import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  AlertTriangle,
  TrendingUp,
  ShoppingCart,
  HeartHandshake,
  Inbox,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  Search,
  ClipboardList,
  CheckCircle2,
  Truck,
  History,
  Bell,
  User,
  Users,
  Building2,
  ShieldCheck,
  Tags,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  end?: boolean;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  donor: [
    { label: 'Dashboard', to: '/donor', icon: LayoutDashboard, end: true },
    { label: 'Inventory', to: '/donor/inventory', icon: Package },
    { label: 'Add Product', to: '/donor/add-product', icon: PlusCircle },
    { label: 'Expiry Monitoring', to: '/donor/expiry', icon: AlertTriangle },
    { label: 'Demand Forecast', to: '/donor/forecast', icon: TrendingUp },
    { label: 'Purchase Recommendations', to: '/donor/recommendations', icon: ShoppingCart },
    { label: 'Food Donations', to: '/donor/donations', icon: HeartHandshake },
    { label: 'Donation Requests', to: '/donor/requests', icon: Inbox },
    { label: 'Waste Analytics', to: '/donor/analytics', icon: BarChart3 },
    { label: 'Reports', to: '/donor/reports', icon: FileText },
    { label: 'Settings', to: '/donor/settings', icon: Settings },
  ],
  receiver: [
    { label: 'Dashboard', to: '/receiver', icon: LayoutDashboard, end: true },
    { label: 'Available Donations', to: '/receiver/donations', icon: HeartHandshake },
    { label: 'Search Food', to: '/receiver/search', icon: Search },
    { label: 'My Requests', to: '/receiver/requests', icon: ClipboardList },
    { label: 'Approved Donations', to: '/receiver/approved', icon: CheckCircle2 },
    { label: 'Collection Tracking', to: '/receiver/tracking', icon: Truck },
    { label: 'Donation History', to: '/receiver/history', icon: History },
    { label: 'Notifications', to: '/receiver/notifications', icon: Bell },
    { label: 'Profile', to: '/receiver/profile', icon: User },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Businesses', to: '/admin/businesses', icon: Building2 },
    { label: 'NGOs', to: '/admin/ngos', icon: ShieldCheck },
    { label: 'Donations', to: '/admin/donations', icon: HeartHandshake },
    { label: 'Requests', to: '/admin/requests', icon: Inbox },
    { label: 'Food Categories', to: '/admin/categories', icon: Tags },
    { label: 'Reports', to: '/admin/reports', icon: FileText },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ],
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  const role: UserRole = currentUser?.role || 'donor';
  const items = ROLE_NAV[role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-gradient-to-b from-forest-900 via-forest-800 to-forest-950 text-white shadow-2xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <NavLink to="/" onClick={onClose}>
            <BrandLogo variant="light" />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-forest-200 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mt-4 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-forest-300">
            {role === 'donor'
              ? 'Business / Donor Portal'
              : role === 'receiver'
              ? 'NGO / Receiver Portal'
              : 'Platform Admin Portal'}
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-white">
            {currentUser?.organizationName}
          </p>
        </div>

        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4 scrollbar-thin">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-forest-500 text-white shadow-md shadow-forest-950/30'
                      : 'text-forest-100/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest-100/90 transition hover:bg-red-500/20 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
