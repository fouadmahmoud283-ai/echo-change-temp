/**
 * API Client for Self-Hosted Backend
 * Replaces Supabase client with direct API calls to Express backend
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Token storage
let accessToken: string | null = localStorage.getItem('access_token');
let refreshToken: string | null = localStorage.getItem('refresh_token');

// Token refresh promise to prevent concurrent refreshes
let refreshPromise: Promise<boolean> | null = null;

/**
 * Set auth tokens
 */
export function setTokens(access: string, refresh: string): void {
  accessToken = access;
  refreshToken = refresh;
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}

/**
 * Clear auth tokens
 */
export function clearTokens(): void {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

/**
 * Get current access token
 */
export function getAccessToken(): string | null {
  return accessToken;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!accessToken;
}

/**
 * Refresh the access token
 */
async function refreshAccessToken(): Promise<boolean> {
  if (!refreshToken) return false;
  
  // Return existing promise if already refreshing
  if (refreshPromise) return refreshPromise;
  
  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      
      if (!response.ok) {
        clearTokens();
        return false;
      }
      
      const data = await response.json();
      setTokens(data.access_token, data.refresh_token);
      return true;
    } catch {
      clearTokens();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  
  return refreshPromise;
}

/**
 * Make an authenticated API request
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: { message: string; code: string } | null }> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;
  
  const headers = new Headers(options.headers);
  
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  
  try {
    let response = await fetch(url, { ...options, headers });
    
    // Try to refresh token if unauthorized
    if (response.status === 401 && refreshToken) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${accessToken}`);
        response = await fetch(url, { ...options, headers });
      }
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        data: null,
        error: {
          message: errorData.error || response.statusText,
          code: errorData.code || `HTTP_${response.status}`,
        },
      };
    }
    
    // Handle empty responses
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    
    return { data, error: null };
  } catch (error) {
    return {
      data: null,
      error: {
        message: error instanceof Error ? error.message : 'Network error',
        code: 'NETWORK_ERROR',
      },
    };
  }
}

/**
 * Auth API
 */
export const auth = {
  async signUp(email: string, password: string, metadata?: Record<string, any>) {
    const result = await apiRequest<{
      user: any;
      access_token: string;
      refresh_token: string;
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, ...metadata }),
    });
    
    if (result.data) {
      setTokens(result.data.access_token, result.data.refresh_token);
    }
    
    return result;
  },
  
  async signIn(email: string, password: string) {
    const result = await apiRequest<{
      user: any;
      access_token: string;
      refresh_token: string;
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (result.data) {
      setTokens(result.data.access_token, result.data.refresh_token);
    }
    
    return result;
  },
  
  async signOut() {
    if (refreshToken) {
      await apiRequest('/auth/signout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    }
    clearTokens();
    return { error: null };
  },
  
  async getUser() {
    return apiRequest<any>('/auth/user');
  },
  
  async updateUser(data: { fullName?: string; avatarUrl?: string; metadata?: any }) {
    return apiRequest('/auth/user', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  async changePassword(currentPassword: string, newPassword: string) {
    return apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
  
  async resetPasswordRequest(email: string) {
    return apiRequest('/auth/recover', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
  
  async resetPassword(email: string, token: string, newPassword: string) {
    return apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, token, newPassword }),
    });
  },
  
  onAuthStateChange(callback: (event: string, session: any) => void) {
    // Simple implementation - check token on load
    const checkAuth = async () => {
      if (accessToken) {
        const { data: user } = await this.getUser();
        if (user) {
          callback('SIGNED_IN', { user, access_token: accessToken });
        } else {
          clearTokens();
          callback('SIGNED_OUT', null);
        }
      } else {
        callback('SIGNED_OUT', null);
      }
    };
    
    checkAuth();
    
    // Return unsubscribe function
    return { data: { subscription: { unsubscribe: () => {} } } };
  },
};

/**
 * Storage API
 */
export const storage = {
  async upload(file: File, options?: { bucket?: string; path?: string; isPublic?: boolean }) {
    const formData = new FormData();
    formData.append('file', file);
    if (options?.bucket) formData.append('bucket', options.bucket);
    if (options?.path) formData.append('path', options.path);
    if (options?.isPublic !== undefined) formData.append('isPublic', String(options.isPublic));
    
    return apiRequest('/storage/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  },
  
  async uploadMultiple(files: File[], options?: { bucket?: string; path?: string; isPublic?: boolean }) {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    if (options?.bucket) formData.append('bucket', options.bucket);
    if (options?.path) formData.append('path', options.path);
    if (options?.isPublic !== undefined) formData.append('isPublic', String(options.isPublic));
    
    return apiRequest('/storage/upload-multiple', {
      method: 'POST',
      body: formData,
      headers: {},
    });
  },
  
  async download(fileId: string) {
    const url = `${API_URL}/storage/download/${fileId}`;
    const headers: Record<string, string> = {};
    if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
    
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error('Download failed');
    
    return response.blob();
  },
  
  getPublicUrl(fileId: string) {
    return `${API_URL}/storage/public/${fileId}`;
  },
  
  async getSignedUrl(fileId: string, expiresIn?: number) {
    return apiRequest<{ url: string }>(`/storage/signed-url/${fileId}${expiresIn ? `?expiresIn=${expiresIn}` : ''}`);
  },
  
  async list(options?: { bucket?: string; prefix?: string }) {
    const params = new URLSearchParams();
    if (options?.bucket) params.set('bucket', options.bucket);
    if (options?.prefix) params.set('prefix', options.prefix);
    
    return apiRequest<any[]>(`/storage/list?${params}`);
  },
  
  async delete(fileId: string) {
    return apiRequest(`/storage/${fileId}`, { method: 'DELETE' });
  },
};

/**
 * Database API (for calling REST endpoints)
 */
export function createDbClient<T = any>(tableName: string) {
  const baseUrl = `${API_URL}/api/${tableName}`;
  
  return {
    async findMany(options?: { page?: number; limit?: number; filter?: Record<string, any> }) {
      const params = new URLSearchParams();
      if (options?.page) params.set('_page', String(options.page));
      if (options?.limit) params.set('_limit', String(options.limit));
      if (options?.filter) {
        Object.entries(options.filter).forEach(([key, value]) => {
          params.set(key, String(value));
        });
      }
      
      return apiRequest<{ data: T[]; pagination: any }>(`${baseUrl}?${params}`);
    },
    
    async findById(id: string) {
      return apiRequest<T>(`${baseUrl}/${id}`);
    },
    
    async create(data: Partial<T>) {
      return apiRequest<T>(baseUrl, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    
    async update(id: string, data: Partial<T>) {
      return apiRequest<T>(`${baseUrl}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    
    async delete(id: string) {
      return apiRequest(`${baseUrl}/${id}`, { method: 'DELETE' });
    },
  };
}

/**
 * Function invocation (for converted edge functions)
 */
export async function invokeFn<T = any>(
  functionName: string,
  options?: { body?: any; method?: string }
) {
  return apiRequest<T>(`/functions/v1/${functionName}`, {
    method: options?.method || 'POST',
    body: options?.body ? JSON.stringify(options.body) : undefined,
  });
}

// Default export for compatibility
export default {
  auth,
  storage,
  invokeFn,
  apiRequest,
};
