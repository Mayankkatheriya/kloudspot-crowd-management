import type { DemographicsBucket, Dwell, EntryPage, Footfall, OccupancyBucket, Range, Site } from './types';

export const API_URL = import.meta.env.VITE_API_URL ?? 'https://hiring-dev.internal.kloudspot.com';

const TOKEN_KEY = 'crowd.token';
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export const UNAUTHORIZED_EVENT = 'crowd:unauthorized';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** The server answers an expired token with 403 "Invalid or expired token", not only 401. */
export const isSessionExpired = (status: number, message?: string) =>
  status === 401 || (status === 403 && /token/i.test(message ?? ''));

async function request<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_URL}/api/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    // An expired or rejected token on any protected call ends the session.
    if (token && isSessionExpired(res.status, data?.message)) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(data?.message ?? data?.errorMessage ?? `Request failed (${res.status})`, res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => request<{ token: string }>('auth/login', { email, password }),
  sites: (signal?: AbortSignal) => request<Site[]>('sites', undefined, signal),
  footfall: (r: Range, signal?: AbortSignal) => request<Footfall>('analytics/footfall', r, signal),
  dwell: (r: Range, signal?: AbortSignal) => request<Dwell>('analytics/dwell', r, signal),
  occupancy: (r: Range, signal?: AbortSignal) =>
    request<{ buckets: OccupancyBucket[] }>('analytics/occupancy', r, signal),
  demographics: (r: Range, signal?: AbortSignal) =>
    request<{ buckets: DemographicsBucket[] }>('analytics/demographics', r, signal),
  entryExit: (r: Range & { pageNumber: number; pageSize: number }, signal?: AbortSignal) =>
    request<EntryPage>('analytics/entry-exit', r, signal),
};
