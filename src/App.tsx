import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { UserRole } from './types';

// Public & Auth Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';

// Donor Pages
import { DonorOverview } from './pages/donor/DonorOverview';
import { InventoryPage } from './pages/donor/InventoryPage';
import { AddProductPage } from './pages/donor/AddProductPage';
import { ExpiryMonitoringPage } from './pages/donor/ExpiryMonitoringPage';
import { DemandForecastPage } from './pages/donor/DemandForecastPage';
import { PurchaseRecommendationsPage } from './pages/donor/PurchaseRecommendationsPage';
import { FoodDonationsPage } from './pages/donor/FoodDonationsPage';
import { DonationRequestsPage } from './pages/donor/DonationRequestsPage';
import { WasteAnalyticsPage } from './pages/donor/WasteAnalyticsPage';

// Receiver Pages
import { ReceiverOverview } from './pages/receiver/ReceiverOverview';
import { AvailableDonationsPage } from './pages/receiver/AvailableDonationsPage';
import { MyRequestsPage } from './pages/receiver/MyRequestsPage';
import { CollectionTrackingPage } from './pages/receiver/CollectionTrackingPage';
import { DonationHistoryPage } from './pages/receiver/DonationHistoryPage';

// Admin Pages
import { AdminOverview } from './pages/admin/AdminOverview';
import {
  AdminUsersPage,
  AdminDonationsPage,
  AdminRequestsPage,
  AdminCategoriesPage,
} from './pages/admin/AdminManagementPages';

// Shared Pages
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ReportsPage } from './pages/shared/ReportsPage';
import { SettingsPage } from './pages/shared/SettingsPage';

const ProtectedRoute: React.FC<{ allowedRoles: UserRole[] }> = ({ allowedRoles }) => {
  const { currentUser, authLoading } = useApp();
  if (authLoading) {
    return <div className="p-10 text-sm text-slate-500">Loading your session…</div>;
  }
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={`/${currentUser.role}`} replace />;
  }
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* Donor / Business Routes */}
          <Route path="/donor" element={<ProtectedRoute allowedRoles={['donor']} />}>
            <Route index element={<DonorOverview />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="add-product" element={<AddProductPage />} />
            <Route path="expiry" element={<ExpiryMonitoringPage />} />
            <Route path="forecast" element={<DemandForecastPage />} />
            <Route path="recommendations" element={<PurchaseRecommendationsPage />} />
            <Route path="donations" element={<FoodDonationsPage />} />
            <Route path="requests" element={<DonationRequestsPage />} />
            <Route path="analytics" element={<WasteAnalyticsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>

          {/* Receiver / NGO Routes */}
          <Route path="/receiver" element={<ProtectedRoute allowedRoles={['receiver']} />}>
            <Route index element={<ReceiverOverview />} />
            <Route path="donations" element={<AvailableDonationsPage title="Available Donations" />} />
            <Route path="search" element={<AvailableDonationsPage title="Search Surplus Food" />} />
            <Route path="requests" element={<MyRequestsPage initialTab="All" />} />
            <Route path="approved" element={<MyRequestsPage initialTab="Approved" />} />
            <Route path="tracking" element={<CollectionTrackingPage />} />
            <Route path="history" element={<DonationHistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<SettingsPage />} />
          </Route>

          {/* Admin Routes (Role-restricted) */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="businesses" element={<AdminUsersPage roleFilter="donor" />} />
            <Route path="ngos" element={<AdminUsersPage roleFilter="receiver" />} />
            <Route path="donations" element={<AdminDonationsPage />} />
            <Route path="requests" element={<AdminRequestsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
