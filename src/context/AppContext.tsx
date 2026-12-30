import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  User,
  UserRole,
  AccountStatus,
  InventoryItem,
  DonationListing,
  DonationRequest,
  AppNotification,
  ToastMessage,
  FoodCategory,
  PurchaseRecommendation,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_INVENTORY,
  INITIAL_DONATIONS,
  INITIAL_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOMMENDATIONS,
  FOOD_IMAGES,
} from '../data/mockData';
import { computeExpiryRisk } from '../services/api';

interface RegisterPayload {
  name: string;
  email: string;
  role: 'donor' | 'receiver';
  organizationName: string;
  organizationType: string;
  phone: string;
  address: string;
  city: string;
  verificationNote?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  inventory: InventoryItem[];
  donations: DonationListing[];
  requests: DonationRequest[];
  notifications: AppNotification[];
  recommendations: PurchaseRecommendation[];
  categories: FoodCategory[];
  toasts: ToastMessage[];
  login: (email: string, roleHint?: UserRole) => Promise<User | null>;
  loginAsDemoRole: (role: UserRole) => void;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  // Inventory
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'status' | 'predictedSurplus' | 'thumbnail'>) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  // Donations
  createDonation: (listing: Omit<DonationListing, 'id' | 'createdAt' | 'status' | 'donorId' | 'donorName' | 'donorType'>) => void;
  requestDonation: (
    donationId: string,
    payload: {
      requiredQuantity: number;
      beneficiariesCount: number;
      collectionDateTime: string;
      contactDetails: string;
      notes: string;
    }
  ) => void;
  approveRequest: (requestId: string) => void;
  rejectRequest: (requestId: string, reason: string) => void;
  confirmPickup: (requestId: string) => void;
  confirmCompleted: (requestId: string) => void;
  // Admin
  updateUserStatus: (userId: string, status: AccountStatus) => void;
  addCategory: (category: FoodCategory) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const CATEGORY_IMAGE_MAP: Record<FoodCategory, string> = {
  'Fresh Produce': FOOD_IMAGES.produce,
  'Dairy & Eggs': FOOD_IMAGES.dairy,
  'Bakery & Bread': FOOD_IMAGES.bakery,
  'Prepared Meals': FOOD_IMAGES.meals,
  'Grains & Pulses': FOOD_IMAGES.grains,
  Beverages: FOOD_IMAGES.beverages,
  'Meat & Seafood': FOOD_IMAGES.meals,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('foodweb_demo_user');
    if (saved) {
      try {
        return JSON.parse(saved) as User;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [donations, setDonations] = useState<DonationListing[]>(INITIAL_DONATIONS);
  const [requests, setRequests] = useState<DonationRequest[]>(INITIAL_REQUESTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [recommendations] = useState<PurchaseRecommendation[]>(INITIAL_RECOMMENDATIONS);
  const [categories, setCategories] = useState<FoodCategory[]>([
    'Fresh Produce',
    'Dairy & Eggs',
    'Bakery & Bread',
    'Prepared Meals',
    'Grains & Pulses',
    'Beverages',
    'Meat & Seafood',
  ]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'read' | 'timestamp'>) => {
      setNotifications((prev) => [
        {
          ...notif,
          id: `not-${Date.now()}`,
          read: false,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    },
    []
  );

  const login = async (email: string, roleHint?: UserRole): Promise<User | null> => {
    await new Promise((r) => setTimeout(r, 450));
    const found =
      users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ||
      users.find((u) => (roleHint ? u.role === roleHint : u.role === 'donor'));

    if (!found) return null;
    if (found.status === 'suspended') {
      addToast({
        title: 'Account Suspended',
        description: 'This demo account is suspended. Contact platform admin.',
        variant: 'error',
      });
      return null;
    }
    setCurrentUser(found);
    localStorage.setItem('foodweb_demo_user', JSON.stringify(found));
    addToast({
      title: `Welcome back, ${found.name}`,
      description: `Signed in to ${found.organizationName} (Demo Session)`,
      variant: 'success',
    });
    return found;
  };

  const loginAsDemoRole = (role: UserRole) => {
    const found = users.find((u) => u.role === role && u.status === 'verified') || users[0];
    setCurrentUser(found);
    localStorage.setItem('foodweb_demo_user', JSON.stringify(found));
    addToast({
      title: `Demo Mode: ${found.organizationName}`,
      description: `Signed in as ${role.toUpperCase()}`,
      variant: 'success',
    });
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    await new Promise((r) => setTimeout(r, 500));
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      organizationName: payload.organizationName,
      organizationType: payload.organizationType,
      phone: payload.phone,
      address: payload.address,
      city: payload.city,
      status: 'verified',
      joinedAt: '2026-12-30',
      verificationNote: payload.verificationNote || 'Demo registration verified',
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    localStorage.setItem('foodweb_demo_user', JSON.stringify(newUser));
    addToast({
      title: 'Registration Successful',
      description: 'Your demo account is ready.',
      variant: 'success',
    });
    return newUser;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('foodweb_demo_user');
    addToast({ title: 'Signed out', description: 'See you soon on FoodWeb.', variant: 'info' });
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    localStorage.setItem('foodweb_demo_user', JSON.stringify(updated));
    addToast({ title: 'Profile Updated', description: 'Your changes have been saved.', variant: 'success' });
  };

  const addInventoryItem = (
    item: Omit<InventoryItem, 'id' | 'status' | 'predictedSurplus' | 'thumbnail'>
  ) => {
    const risk = computeExpiryRisk(item.expiryDate);
    const status =
      risk === 'High' ? 'High Risk' : risk === 'Medium' ? 'Expiring Soon' : 'Optimal';
    const predictedSurplus = Math.max(0, Math.round(item.quantity - item.avgDailyConsumption * 3));
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
      status,
      predictedSurplus,
      thumbnail: CATEGORY_IMAGE_MAP[item.category] || FOOD_IMAGES.produce,
    };
    setInventory((prev) => [newItem, ...prev]);
    addToast({
      title: 'Product Added',
      description: `${item.productName} (${item.batchId}) added to inventory.`,
      variant: 'success',
    });
  };

  const updateInventoryItem = (id: string, updates: Partial<InventoryItem>) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...updates };
        const risk = computeExpiryRisk(merged.expiryDate);
        merged.status =
          merged.quantity === 0
            ? 'Out of Stock'
            : risk === 'High'
            ? 'High Risk'
            : risk === 'Medium'
            ? 'Expiring Soon'
            : 'Optimal';
        return merged;
      })
    );
    addToast({ title: 'Inventory Updated', variant: 'success' });
  };

  const deleteInventoryItem = (id: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
    addToast({ title: 'Product Removed', description: 'Inventory batch deleted.', variant: 'info' });
  };

  const createDonation = (
    listing: Omit<DonationListing, 'id' | 'createdAt' | 'status' | 'donorId' | 'donorName' | 'donorType'>
  ) => {
    const newListing: DonationListing = {
      ...listing,
      id: `DON-${Math.floor(400 + Math.random() * 599)}`,
      donorId: currentUser?.id || 'usr-donor-1',
      donorName: currentUser?.organizationName || 'GreenHarvest Bistro & Market',
      donorType: currentUser?.organizationType || 'Restaurant & Organic Market',
      status: 'Available',
      createdAt: new Date().toISOString(),
      imageUrl: listing.imageUrl || CATEGORY_IMAGE_MAP[listing.category],
    };
    setDonations((prev) => [newListing, ...prev]);
    pushNotification({
      title: 'New Food Donation Available',
      message: `${newListing.quantity} ${newListing.unit} of ${newListing.foodName} listed by ${newListing.donorName}.`,
      type: 'donation',
      roleTarget: 'receiver',
      link: '/receiver/donations',
    });
    addToast({
      title: 'Donation Published',
      description: `${newListing.foodName} is now live in the Donation Marketplace.`,
      variant: 'success',
    });
  };

  const requestDonation = (
    donationId: string,
    payload: {
      requiredQuantity: number;
      beneficiariesCount: number;
      collectionDateTime: string;
      contactDetails: string;
      notes: string;
    }
  ) => {
    const donation = donations.find((d) => d.id === donationId);
    if (!donation) return;

    const newReq: DonationRequest = {
      id: `REQ-${Math.floor(810 + Math.random() * 180)}`,
      donationId: donation.id,
      foodName: donation.foodName,
      foodImage: donation.imageUrl,
      category: donation.category,
      donorId: donation.donorId,
      donorName: donation.donorName,
      pickupLocation: donation.pickupLocation,
      receiverId: currentUser?.id || 'usr-receiver-1',
      receiverName: currentUser?.organizationName || 'NourishHope Community Kitchen',
      requiredQuantity: payload.requiredQuantity,
      unit: donation.unit,
      beneficiariesCount: payload.beneficiariesCount,
      collectionDateTime: payload.collectionDateTime,
      contactDetails: payload.contactDetails,
      notes: payload.notes,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setRequests((prev) => [newReq, ...prev]);
    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? { ...d, status: 'Requested', receiverName: newReq.receiverName }
          : d
      )
    );
    pushNotification({
      title: 'New Donation Request Received',
      message: `${newReq.receiverName} requested ${newReq.requiredQuantity} ${newReq.unit} of ${newReq.foodName}.`,
      type: 'request',
      roleTarget: 'donor',
      link: '/donor/requests',
    });
    addToast({
      title: 'Request Submitted',
      description: `Your request (${newReq.id}) was sent to ${donation.donorName}.`,
      variant: 'success',
    });
  };

  const approveRequest = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'Approved', updatedAt: new Date().toISOString() }
          : r
      )
    );
    setDonations((prev) =>
      prev.map((d) => (d.id === req.donationId ? { ...d, status: 'Approved' } : d))
    );
    pushNotification({
      title: 'Donation Approved',
      message: `${req.donorName} approved your request for ${req.foodName}.`,
      type: 'approval',
      roleTarget: 'receiver',
      link: '/receiver/tracking',
    });
    addToast({ title: 'Request Approved', description: `${req.receiverName} has been notified.`, variant: 'success' });
  };

  const rejectRequest = (requestId: string, reason: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Rejected',
              rejectionReason: reason,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    setDonations((prev) =>
      prev.map((d) =>
        d.id === req.donationId ? { ...d, status: 'Available', receiverName: undefined } : d
      )
    );
    pushNotification({
      title: 'Donation Request Rejected',
      message: `Request for ${req.foodName} was declined: ${reason}`,
      type: 'request',
      roleTarget: 'receiver',
      link: '/receiver/requests',
    });
    addToast({ title: 'Request Rejected', variant: 'info' });
  };

  const confirmPickup = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, pickupConfirmed: true, updatedAt: new Date().toISOString() }
          : r
      )
    );
    addToast({ title: 'Pickup Scheduled & Confirmed', variant: 'success' });
  };

  const confirmCompleted = (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Completed',
              pickupConfirmed: true,
              collectionConfirmed: true,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
    setDonations((prev) =>
      prev.map((d) => (d.id === req.donationId ? { ...d, status: 'Completed' } : d))
    );
    pushNotification({
      title: 'Collection Confirmed',
      message: `${req.requiredQuantity} ${req.unit} of ${req.foodName} successfully collected by ${req.receiverName}.`,
      type: 'collection',
      roleTarget: 'all',
      link: '/receiver/history',
    });
    addToast({
      title: 'Donation Completed!',
      description: 'Thank you for turning food surplus into community value.',
      variant: 'success',
    });
  };

  const updateUserStatus = (userId: string, status: AccountStatus) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    addToast({
      title: 'Account Status Updated',
      description: `User status set to ${status}.`,
      variant: 'success',
    });
  };

  const addCategory = (category: FoodCategory) => {
    if (!categories.includes(category)) {
      setCategories((prev) => [...prev, category]);
      addToast({ title: 'Category Added', description: category, variant: 'success' });
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast({ title: 'All notifications marked as read', variant: 'info' });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        inventory,
        donations,
        requests,
        notifications,
        recommendations,
        categories,
        toasts,
        login,
        loginAsDemoRole,
        register,
        logout,
        updateProfile,
        addToast,
        dismissToast,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        createDonation,
        requestDonation,
        approveRequest,
        rejectRequest,
        confirmPickup,
        confirmCompleted,
        updateUserStatus,
        addCategory,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
