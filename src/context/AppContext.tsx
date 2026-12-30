import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  User,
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
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOMMENDATIONS,
  FOOD_IMAGES,
} from '../data/mockData';
import {
  API_ENDPOINTS,
  apiRequest,
  clearToken,
  computeExpiryRisk,
  getToken,
  setToken,
  ApiError,
} from '../services/api';
import {
  BackendDonation,
  BackendProfile,
  BackendRequest,
  toDonationListing,
  toDonationRequest,
  toIsoDateTime,
  toUser,
} from '../services/mappers';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'donor' | 'receiver';
  organizationName: string;
  organizationType: string;
  phone: string;
  address: string;
  city: string;
  verificationNote?: string;
}

interface TokenResponse {
  access_token: string;
  role: string;
  user_id: number;
  full_name: string;
}

interface AppContextType {
  currentUser: User | null;
  authLoading: boolean;
  users: User[];
  inventory: InventoryItem[];
  donations: DonationListing[];
  requests: DonationRequest[];
  notifications: AppNotification[];
  recommendations: PurchaseRecommendation[];
  categories: FoodCategory[];
  toasts: ToastMessage[];
  login: (email: string, password: string) => Promise<User | null>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  // Inventory (local only)
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'status' | 'predictedSurplus' | 'thumbnail'>) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  // Donations (saved on the server)
  createDonation: (
    listing: Omit<DonationListing, 'id' | 'createdAt' | 'status' | 'donorId' | 'donorName' | 'donorType'>
  ) => Promise<void>;
  requestDonation: (
    donationId: string,
    payload: {
      requiredQuantity: number;
      beneficiariesCount: number;
      collectionDateTime: string;
      contactDetails: string;
      notes: string;
    }
  ) => Promise<void>;
  approveRequest: (requestId: string) => Promise<void>;
  rejectRequest: (requestId: string, reason: string) => Promise<void>;
  confirmPickup: (requestId: string) => void;
  confirmCompleted: (requestId: string) => Promise<void>;
  // Admin (local only)
  updateUserStatus: (userId: string, status: AccountStatus) => void;
  addCategory: (category: FoodCategory) => void;
  // Notifications (local only)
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
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(getToken()));

  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [donations, setDonations] = useState<DonationListing[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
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

  const errorToast = useCallback(
    (title: string, error: unknown) => {
      const description = error instanceof Error ? error.message : 'Something went wrong.';
      addToast({ title, description, variant: 'error' });
    },
    [addToast]
  );

  /** Reloads donations and requests from the server for the signed-in user. */
  const refreshData = useCallback(async () => {
    const [serverDonations, serverRequests] = await Promise.all([
      apiRequest<BackendDonation[]>(API_ENDPOINTS.donations.list),
      apiRequest<BackendRequest[]>(API_ENDPOINTS.requests.list),
    ]);
    setDonations(serverDonations.map(toDonationListing));
    setRequests((prev) => serverRequests.map((r) => toDonationRequest(r, prev.find((p) => p.id === String(r.id)))));
  }, []);

  // Restore the session on page load if a token is saved.
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    (async () => {
      try {
        const profile = await apiRequest<BackendProfile>(API_ENDPOINTS.auth.me);
        if (cancelled) return;
        setCurrentUser(toUser(profile));
        await refreshData();
      } catch {
        if (!cancelled) {
          clearToken();
          setCurrentUser(null);
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshData]);

  const login = async (email: string, password: string): Promise<User | null> => {
    try {
      const token = await apiRequest<TokenResponse>(API_ENDPOINTS.auth.login, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(token.access_token);
      const profile = await apiRequest<BackendProfile>(API_ENDPOINTS.auth.me);
      const user = toUser(profile);
      setCurrentUser(user);
      await refreshData();
      addToast({
        title: `Welcome back, ${user.name}`,
        description: `Signed in to ${user.organizationName}.`,
        variant: 'success',
      });
      return user;
    } catch (error) {
      clearToken();
      setCurrentUser(null);
      if (error instanceof ApiError && error.status === 401) {
        addToast({ title: 'Sign-in failed', description: 'Invalid email or password.', variant: 'error' });
      } else {
        errorToast('Sign-in failed', error);
      }
      return null;
    }
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    try {
      await apiRequest<BackendProfile>(API_ENDPOINTS.auth.register, {
        method: 'POST',
        body: JSON.stringify({
          full_name: payload.name,
          email: payload.email,
          phone: payload.phone || null,
          password: payload.password,
          role: payload.role,
          organization_name: payload.organizationName,
          organization_type: payload.organizationType,
          address: payload.address,
          city: payload.city,
          registration_or_license_number: payload.verificationNote || null,
        }),
      });
    } catch (error) {
      errorToast('Registration failed', error);
      throw error;
    }
    const user = await login(payload.email, payload.password);
    if (!user) throw new Error('Your account was created, but signing in failed.');
    addToast({
      title: 'Registration Successful',
      description: 'Your account is ready.',
      variant: 'success',
    });
    return user;
  };

  const logout = () => {
    clearToken();
    setCurrentUser(null);
    setDonations([]);
    setRequests([]);
    addToast({ title: 'Signed out', description: 'See you soon on FoodWeb.', variant: 'info' });
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    addToast({ title: 'Profile Updated', description: 'Your changes have been saved on this device.', variant: 'success' });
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

  const createDonation = async (
    listing: Omit<DonationListing, 'id' | 'createdAt' | 'status' | 'donorId' | 'donorName' | 'donorType'>
  ) => {
    try {
      await apiRequest<BackendDonation>(API_ENDPOINTS.donations.create, {
        method: 'POST',
        body: JSON.stringify({
          food_name: listing.foodName,
          category: listing.category,
          description: listing.description || null,
          quantity: listing.quantity,
          unit: listing.unit,
          preparation_date: toIsoDateTime(listing.preparationDate),
          use_by_deadline: toIsoDateTime(listing.useByDeadline),
          storage_condition: listing.storageCondition,
          food_temperature: listing.foodTemperature,
          pickup_location: listing.pickupLocation,
          city: listing.city,
          collection_window: listing.availableCollectionTime,
          safety_hygiene_verified: listing.safetyEligible,
          safety_temp_verified: listing.safetyEligible,
          safety_notes: listing.safetyNotes || null,
        }),
      });
      await refreshData();
      addToast({
        title: 'Donation Published',
        description: `${listing.foodName} is now live in the Donation Marketplace.`,
        variant: 'success',
      });
    } catch (error) {
      errorToast('Donation not published', error);
    }
  };

  const requestDonation = async (
    donationId: string,
    payload: {
      requiredQuantity: number;
      beneficiariesCount: number;
      collectionDateTime: string;
      contactDetails: string;
      notes: string;
    }
  ) => {
    try {
      await apiRequest<BackendRequest>(API_ENDPOINTS.donations.request(Number(donationId)), {
        method: 'POST',
        body: JSON.stringify({
          requested_quantity: payload.requiredQuantity,
          beneficiaries_count: payload.beneficiariesCount,
          preferred_pickup_time: payload.collectionDateTime,
          contact_details: payload.contactDetails,
          notes: payload.notes || null,
        }),
      });
      await refreshData();
      addToast({
        title: 'Request Submitted',
        description: 'The donor has been sent your request.',
        variant: 'success',
      });
    } catch (error) {
      errorToast('Request not sent', error);
    }
  };

  const approveRequest = async (requestId: string) => {
    try {
      await apiRequest<BackendRequest>(API_ENDPOINTS.requests.approve(Number(requestId)), { method: 'PUT' });
      await refreshData();
      addToast({ title: 'Request Approved', description: 'The receiver can now arrange collection.', variant: 'success' });
    } catch (error) {
      errorToast('Could not approve request', error);
    }
  };

  const rejectRequest = async (requestId: string, reason: string) => {
    try {
      await apiRequest<BackendRequest>(API_ENDPOINTS.requests.reject(Number(requestId)), {
        method: 'PUT',
        body: JSON.stringify({ rejection_reason: reason }),
      });
      await refreshData();
      addToast({ title: 'Request Rejected', variant: 'info' });
    } catch (error) {
      errorToast('Could not reject request', error);
    }
  };

  // The API has no separate pickup step, so this is kept in this browser only.
  const confirmPickup = (requestId: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, pickupConfirmed: true, updatedAt: new Date().toISOString() } : r
      )
    );
    addToast({ title: 'Pickup Scheduled & Confirmed', variant: 'success' });
  };

  const confirmCompleted = async (requestId: string) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    if (!req.collectionId) {
      addToast({
        title: 'Collection not ready',
        description: 'The donor must approve this request before collection can be confirmed.',
        variant: 'error',
      });
      return;
    }
    try {
      await apiRequest(API_ENDPOINTS.collections.confirm(Number(req.collectionId)), {
        method: 'PUT',
        body: JSON.stringify({ collected_quantity: req.requiredQuantity }),
      });
      await refreshData();
      addToast({
        title: 'Donation Completed!',
        description: 'Thank you for turning food surplus into community value.',
        variant: 'success',
      });
    } catch (error) {
      errorToast('Could not confirm collection', error);
    }
  };

  const updateUserStatus = (userId: string, status: AccountStatus) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    addToast({
      title: 'Account Status Updated',
      description: `User status set to ${status}. (Admin changes are local until the admin API is wired.)`,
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
        authLoading,
        users,
        inventory,
        donations,
        requests,
        notifications,
        recommendations,
        categories,
        toasts,
        login,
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
