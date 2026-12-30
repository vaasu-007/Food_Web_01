import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Bell,
  ChevronRight,
  User as UserIcon,
  Settings,
  LogOut,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { NotificationPanel } from '../common/NotificationPanel';
import { useApp } from '../../context/AppContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const LABEL_MAP: Record<string, string> = {
  donor: 'Dashboard',
  receiver: 'Dashboard',
  admin: 'Dashboard',
  inventory: 'Inventory',
  'add-product': 'Add Product',
  expiry: 'Expiry Monitoring',
  forecast: 'Demand Forecast',
  recommendations: 'Purchase Recommendations',
  donations: 'Food Donations',
  requests: 'Donation Requests',
  analytics: 'Waste Analytics',
  reports: 'Reports',
  settings: 'Settings',
  search: 'Search Food',
  approved: 'Approved Donations',
  tracking: 'Collection Tracking',
  history: 'Donation History',
  notifications: 'Notifications',
  profile: 'Profile',
  users: 'Users',
  businesses: 'Businesses',
  ngos: 'NGOs',
  categories: 'Food Categories',
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { currentUser, notifications, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node))
        setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter(
    (n) => !n.read && (n.roleTarget === 'all' || n.roleTarget === currentUser?.role)
  ).length;

  const segments = location.pathname.split('/').filter(Boolean);

  return (
    <div className="flex min-h-screen bg-[#FAF8F3]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E7E2D8] bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-[#E2DDD2] p-2 text-slate-700 hover:bg-cream-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs sm:flex">
              <Link to="/" className="font-medium text-slate-400 hover:text-forest-800">
                FoodWeb
              </Link>
              {segments.map((seg, idx) => {
                const path = '/' + segments.slice(0, idx + 1).join('/');
                const isLast = idx === segments.length - 1;
                const label = LABEL_MAP[seg] || seg;
                return (
                  <React.Fragment key={path}>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                    {isLast ? (
                      <span className="font-semibold text-forest-800">{label}</span>
                    ) : (
                      <Link to={path} className="font-medium text-slate-500 hover:text-forest-800">
                        {label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full bg-forest-50 px-3 py-1 text-[11px] font-semibold text-forest-800 ring-1 ring-forest-200 md:inline-flex">
              Demo Environment
            </span>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2DDD2] bg-white text-slate-600 transition hover:bg-cream-100 hover:text-forest-800"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-forest-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50">
                  <NotificationPanel onClose={() => setNotifOpen(false)} />
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-[#E2DDD2] bg-white py-1.5 pl-2 pr-3 transition hover:bg-cream-100"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-xs font-bold text-white">
                  {currentUser?.name?.charAt(0) || 'F'}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-slate-850 leading-tight">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] capitalize text-slate-500">{currentUser?.role}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-[#E7E2D8] bg-white p-2 shadow-xl">
                  <div className="border-b border-cream-200 px-3 py-2">
                    <p className="text-xs font-semibold text-slate-850">{currentUser?.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{currentUser?.email}</p>
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate(
                          currentUser?.role === 'receiver'
                            ? '/receiver/profile'
                            : `/${currentUser?.role || 'donor'}/settings`
                        );
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-cream-100"
                    >
                      {currentUser?.role === 'receiver' ? (
                        <UserIcon className="h-3.5 w-3.5" />
                      ) : (
                        <Settings className="h-3.5 w-3.5" />
                      )}
                      Profile & Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
