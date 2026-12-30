/**
 * Converts FastAPI response shapes into the shapes the frontend pages already use.
 */
import type {
  AccountStatus,
  DonationListing,
  DonationRequest,
  DonationStatus,
  FoodCategory,
  RequestStatus,
  StorageType,
  User,
  UserRole,
} from '../types';
import { FOOD_IMAGES } from '../data/mockData';

// ---- Backend shapes (see backend/app/schemas) ----

export interface BackendProfile {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  verification_status: 'pending' | 'verified' | 'rejected' | 'suspended';
  is_active: boolean;
  created_at: string;
  organization_name: string | null;
  organization_type: string | null;
  address: string | null;
  city: string | null;
}

export interface BackendDonation {
  id: number;
  business_id: number;
  donor_user_id: number;
  donor_name: string;
  food_name: string;
  category: string;
  description: string | null;
  quantity: number;
  unit: string;
  preparation_date: string;
  use_by_deadline: string;
  storage_condition: string;
  food_temperature: string;
  pickup_location: string;
  city: string;
  collection_window: string;
  safety_hygiene_verified: boolean;
  safety_temp_verified: boolean;
  safety_notes: string | null;
  status: string;
  created_at: string;
}

export interface BackendRequest {
  id: number;
  donation_id: number;
  organization_id: number;
  organization_name: string;
  receiver_user_id: number;
  donor_user_id: number;
  donor_name: string;
  food_name: string;
  category: string;
  unit: string;
  pickup_location: string;
  collection_id: number | null;
  requested_quantity: number;
  beneficiaries_count: number;
  preferred_pickup_time: string;
  contact_details: string;
  notes: string | null;
  rejection_reason: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

// ---- Helpers ----

const FOOD_CATEGORIES: FoodCategory[] = [
  'Fresh Produce',
  'Dairy & Eggs',
  'Bakery & Bread',
  'Prepared Meals',
  'Grains & Pulses',
  'Beverages',
  'Meat & Seafood',
];

const categoryImage = (category: string): string => {
  switch (category) {
    case 'Fresh Produce':
      return FOOD_IMAGES.produce;
    case 'Dairy & Eggs':
      return FOOD_IMAGES.dairy;
    case 'Bakery & Bread':
      return FOOD_IMAGES.bakery;
    case 'Grains & Pulses':
      return FOOD_IMAGES.grains;
    case 'Beverages':
      return FOOD_IMAGES.beverages;
    default:
      return FOOD_IMAGES.meals;
  }
};

const asCategory = (category: string): FoodCategory =>
  (FOOD_CATEGORIES.includes(category as FoodCategory) ? category : 'Prepared Meals') as FoodCategory;

/** The donation form sends "YYYY-MM-DD" or "YYYY-MM-DD HH:MM"; the API needs an ISO datetime. */
export function toIsoDateTime(value: string): string {
  const m = value.trim().match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2})(:\d{2})?)?$/);
  if (!m) return value;
  const time = m[2] ? `${m[2]}${m[3] || ':00'}` : '00:00:00';
  return `${m[1]}T${time}`;
}

const donationStatus = (status: string): DonationStatus => {
  switch (status) {
    case 'Requested':
      return 'Requested';
    case 'Approved':
      return 'Approved';
    case 'Collected':
      return 'Completed';
    case 'Expired':
    case 'Cancelled':
      return 'Expired';
    default:
      return 'Available';
  }
};

const requestStatus = (status: string): RequestStatus => {
  switch (status) {
    case 'Approved':
      return 'Approved';
    case 'Rejected':
    case 'Cancelled':
      return 'Rejected';
    case 'Collected':
      return 'Completed';
    default:
      return 'Pending';
  }
};

// ---- Public mappers ----

export function toUser(profile: BackendProfile): User {
  const status: AccountStatus =
    profile.verification_status === 'verified'
      ? 'verified'
      : profile.verification_status === 'pending'
      ? 'pending'
      : 'suspended';
  return {
    id: String(profile.id),
    name: profile.full_name,
    email: profile.email,
    role: profile.role,
    organizationName: profile.organization_name || profile.full_name,
    organizationType: profile.organization_type || '',
    phone: profile.phone || '',
    address: profile.address || '',
    city: profile.city || '',
    status,
    joinedAt: profile.created_at.slice(0, 10),
  };
}

export function toDonationListing(d: BackendDonation): DonationListing {
  return {
    id: String(d.id),
    foodName: d.food_name,
    category: asCategory(d.category),
    description: d.description || '',
    quantity: d.quantity,
    unit: d.unit,
    preparationDate: d.preparation_date.slice(0, 10),
    useByDeadline: d.use_by_deadline.slice(0, 16).replace('T', ' '),
    storageCondition: d.storage_condition as StorageType,
    foodTemperature: d.food_temperature,
    pickupLocation: d.pickup_location,
    city: d.city,
    availableCollectionTime: d.collection_window,
    imageUrl: categoryImage(d.category),
    donorId: String(d.donor_user_id),
    donorName: d.donor_name,
    donorType: '',
    safetyEligible: d.safety_hygiene_verified && d.safety_temp_verified,
    safetyNotes: d.safety_notes || '',
    status: donationStatus(d.status),
    createdAt: d.created_at,
  };
}

export function toDonationRequest(r: BackendRequest, previous?: DonationRequest): DonationRequest {
  const status = requestStatus(r.status);
  return {
    id: String(r.id),
    donationId: String(r.donation_id),
    foodName: r.food_name,
    foodImage: categoryImage(r.category),
    category: asCategory(r.category),
    donorId: String(r.donor_user_id),
    donorName: r.donor_name,
    pickupLocation: r.pickup_location,
    receiverId: String(r.receiver_user_id),
    receiverName: r.organization_name,
    requiredQuantity: r.requested_quantity,
    unit: r.unit,
    beneficiariesCount: r.beneficiaries_count,
    collectionDateTime: r.preferred_pickup_time,
    contactDetails: r.contact_details,
    notes: r.notes || '',
    status,
    rejectionReason: r.rejection_reason || undefined,
    collectionId: r.collection_id !== null ? String(r.collection_id) : undefined,
    // Pickup confirmation is not stored by the API; keep what this browser already knows.
    pickupConfirmed: previous?.pickupConfirmed ?? false,
    collectionConfirmed: status === 'Completed',
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
