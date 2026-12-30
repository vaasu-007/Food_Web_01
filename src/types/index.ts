export type UserRole = 'donor' | 'receiver' | 'admin';

export type AccountStatus = 'verified' | 'pending' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationName: string;
  organizationType: string;
  phone: string;
  address: string;
  city: string;
  status: AccountStatus;
  avatar?: string;
  joinedAt: string;
  verificationNote?: string;
}

export type FoodCategory =
  | 'Fresh Produce'
  | 'Dairy & Eggs'
  | 'Bakery & Bread'
  | 'Prepared Meals'
  | 'Grains & Pulses'
  | 'Beverages'
  | 'Meat & Seafood';

export type StorageType = 'Refrigerated' | 'Frozen' | 'Dry Pantry' | 'Ambient';

export type InventoryStatus = 'Optimal' | 'Expiring Soon' | 'High Risk' | 'Out of Stock';

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  category: FoodCategory;
  batchId: string;
  quantity: number;
  unit: string;
  purchaseDate: string;
  manufacturingDate: string;
  expiryDate: string;
  storageType: StorageType;
  storageTemperature: string;
  supplier: string;
  status: InventoryStatus;
  avgDailyConsumption: number;
  predictedSurplus: number;
  thumbnail: string;
}

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface DemandForecastPoint {
  day: string;
  date: string;
  historicalSales: number;
  predictedDemand: number;
  productName: string;
}

export interface PurchaseRecommendation {
  id: string;
  productName: string;
  category: FoodCategory;
  currentUsableStock: number;
  predictedDemand: number;
  safetyStock: number;
  incomingPurchaseQty: number;
  recommendedPurchaseQty: number;
  unit: string;
  urgency: 'Urgent' | 'Normal' | 'No Purchase Needed';
  explanation: string;
}

export type DonationStatus = 'Available' | 'Requested' | 'Approved' | 'Completed' | 'Expired';

export interface DonationListing {
  id: string;
  foodName: string;
  category: FoodCategory;
  description: string;
  quantity: number;
  unit: string;
  preparationDate: string;
  useByDeadline: string;
  storageCondition: StorageType;
  foodTemperature: string;
  pickupLocation: string;
  city: string;
  availableCollectionTime: string;
  imageUrl: string;
  donorId: string;
  donorName: string;
  donorType: string;
  safetyEligible: boolean;
  safetyNotes: string;
  status: DonationStatus;
  receiverName?: string;
  createdAt: string;
}

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed';

export interface DonationRequest {
  id: string;
  donationId: string;
  foodName: string;
  foodImage: string;
  category: FoodCategory;
  donorId: string;
  donorName: string;
  pickupLocation: string;
  receiverId: string;
  receiverName: string;
  requiredQuantity: number;
  unit: string;
  beneficiariesCount: number;
  collectionDateTime: string;
  contactDetails: string;
  notes: string;
  status: RequestStatus;
  rejectionReason?: string;
  collectionId?: string;
  pickupConfirmed?: boolean;
  collectionConfirmed?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'expiry' | 'request' | 'approval' | 'collection' | 'donation' | 'system';
  roleTarget: UserRole | 'all';
  read: boolean;
  timestamp: string;
  link?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}
