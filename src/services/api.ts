/**
 * FastAPI-ready API Service Layer for FoodWeb.
 * Currently backed by structured frontend demo state; swap BASE_URL and fetch calls
 * when connecting to the FastAPI backend.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  auth: {
    login: `${BASE_URL}/api/auth/login`,
    register: `${BASE_URL}/api/auth/register`,
    logout: `${BASE_URL}/api/auth/logout`,
  },
  inventory: {
    list: `${BASE_URL}/api/inventory`,
    create: `${BASE_URL}/api/inventory`,
    update: (id: string) => `${BASE_URL}/api/inventory/${id}`,
    delete: (id: string) => `${BASE_URL}/api/inventory/${id}`,
  },
  ai: {
    expiry: `${BASE_URL}/api/predictions/expiry`,
    demand: `${BASE_URL}/api/predictions/demand`,
    purchase: `${BASE_URL}/api/recommendations/purchase`,
    demoDemandList: `${BASE_URL}/api/predictions/demo/demand`,
    demoDemandForecast: (id: string) => `${BASE_URL}/api/predictions/demo/demand/${encodeURIComponent(id)}`,
  },
  donations: {
    list: `${BASE_URL}/api/donations`,
    create: `${BASE_URL}/api/donations`,
    request: (id: string) => `${BASE_URL}/api/donations/${id}/request`,
    approveRequest: (id: string) => `${BASE_URL}/api/requests/${id}/approve`,
    rejectRequest: (id: string) => `${BASE_URL}/api/requests/${id}/reject`,
    confirmCollection: (id: string) => `${BASE_URL}/api/collections/${id}/confirm`,
  },
  analytics: {
    donor: `${BASE_URL}/api/analytics/donor`,
    receiver: `${BASE_URL}/api/analytics/receiver`,
    admin: `${BASE_URL}/api/analytics/admin`,
  },
};

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API error ${response.status}: ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date('2026-12-30T00:00:00');
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function computeExpiryRisk(expiryDate: string): 'Low' | 'Medium' | 'High' {
  const days = getDaysUntil(expiryDate);
  if (days <= 1) return 'High';
  if (days <= 5) return 'Medium';
  return 'Low';
}
