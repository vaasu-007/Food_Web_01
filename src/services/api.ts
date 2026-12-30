/**
 * API service layer for FoodWeb. Talks to the FastAPI backend and keeps the login token in
 * localStorage. Set VITE_API_URL to point at a different backend.
 */

// Use the same host the page was opened from (this PC or its LAN address), port 8000.
const BASE_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000`;
export const TOKEN_KEY = 'foodweb_token';

export const API_ENDPOINTS = {
  auth: {
    login: `${BASE_URL}/api/auth/login`,
    register: `${BASE_URL}/api/auth/register`,
    me: `${BASE_URL}/api/auth/me`,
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
    demoDemandSummary: `${BASE_URL}/api/predictions/demo/demand/summary`,
    demoExpiry: `${BASE_URL}/api/predictions/demo/expiry`,
    demoDemandForecast: (id: string) => `${BASE_URL}/api/predictions/demo/demand/${encodeURIComponent(id)}`,
  },
  donations: {
    list: `${BASE_URL}/api/donations`,
    create: `${BASE_URL}/api/donations`,
    request: (id: number) => `${BASE_URL}/api/donations/${id}/request`,
  },
  requests: {
    list: `${BASE_URL}/api/requests`,
    approve: (id: number) => `${BASE_URL}/api/requests/${id}/approve`,
    reject: (id: number) => `${BASE_URL}/api/requests/${id}/reject`,
  },
  collections: {
    confirm: (id: number) => `${BASE_URL}/api/collections/${id}/confirm`,
  },
  analytics: {
    donor: `${BASE_URL}/api/analytics/donor`,
    receiver: `${BASE_URL}/api/analytics/receiver`,
    admin: `${BASE_URL}/api/analytics/admin`,
  },
};

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Turns FastAPI error bodies (string or validation list) into one readable message. */
function errorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((d) => (d && typeof d === 'object' && 'msg' in d ? String((d as { msg: unknown }).msg) : ''))
        .filter(Boolean)
        .join('; ') || fallback;
    }
  }
  return fallback;
}

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...((options.headers as Record<string, string>) || {}),
      },
    });
  } catch {
    throw new ApiError('Could not reach the FoodWeb server. Is the backend running?', 0);
  }

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new ApiError(
      errorMessage(body, `Request failed (${response.status}).`),
      response.status
    );
  }
  return body as T;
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
