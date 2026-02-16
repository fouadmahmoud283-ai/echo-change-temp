/**
 * Supabase-compatible client for self-hosted backend
 * This file provides the same interface as @supabase/supabase-js
 * but routes all calls through the self-hosted Express backend.
 * 
 * AUTO-GENERATED - DO NOT EDIT
 */
import { auth, storage, invokeFn, apiRequest, getAccessToken, clearTokens } from '../../lib/api';

// Re-export the API client as 'supabase' for compatibility
export const supabase = {
  auth: {
    getSession: async () => {
      const token = getAccessToken();
      if (!token) return { data: { session: null }, error: null };
      
      const { data: user, error } = await auth.getUser();
      if (error) return { data: { session: null }, error };
      
      return {
        data: {
          session: {
            access_token: token,
            user,
          }
        },
        error: null
      };
    },
    
    getUser: async () => {
      const { data, error } = await auth.getUser();
      return { data: { user: data }, error };
    },
    
    signInWithPassword: async (credentials: { email: string; password: string }) => {
      const { data, error } = await auth.signIn(credentials.email, credentials.password);
      if (error) return { data: { user: null, session: null }, error };
      
      return {
        data: {
          user: data.user,
          session: {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            user: data.user,
          }
        },
        error: null
      };
    },
    
    signUp: async (credentials: { email: string; password: string; options?: { data?: any } }) => {
      const { data, error } = await auth.signUp(credentials.email, credentials.password, credentials.options?.data);
      if (error) return { data: { user: null, session: null }, error };
      
      return {
        data: {
          user: data.user,
          session: {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            user: data.user,
          }
        },
        error: null
      };
    },
    
    signOut: async () => {
      await auth.signOut();
      return { error: null };
    },
    
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      // Check current auth state
      const token = getAccessToken();
      if (token) {
        auth.getUser().then(({ data }) => {
          if (data) {
            callback('SIGNED_IN', { access_token: token, user: data });
          } else {
            callback('SIGNED_OUT', null);
          }
        });
      } else {
        setTimeout(() => callback('SIGNED_OUT', null), 0);
      }
      
      return {
        data: {
          subscription: {
            unsubscribe: () => {}
          }
        }
      };
    },
    
    updateUser: async (attributes: { data?: any }) => {
      const { data, error } = await auth.updateUser(attributes.data || attributes);
      return { data: { user: data }, error };
    },
  },
  
  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: File) => {
        const { data, error } = await storage.upload(file, { bucket, path });
        return { data, error };
      },
      download: async (path: string) => {
        const blob = await storage.download(path);
        return { data: blob, error: null };
      },
      getPublicUrl: (path: string) => {
        return { data: { publicUrl: storage.getPublicUrl(path) } };
      },
      remove: async (paths: string[]) => {
        for (const p of paths) {
          await storage.delete(p);
        }
        return { data: null, error: null };
      },
      list: async (prefix?: string) => {
        const { data, error } = await storage.list({ bucket, prefix });
        return { data, error };
      },
    }),
  },
  
  functions: {
    invoke: async <T = any>(functionName: string, options?: { body?: any }) => {
      return invokeFn<T>(functionName, options);
    },
  },
  
  from: (table: string) => createQueryBuilder(table),
  
  rpc: async (functionName: string, params?: any) => {
    return apiRequest(`/api/rpc/${functionName}`, {
      method: 'POST',
      body: JSON.stringify(params || {}),
    });
  },
  
  /**
   * Mock realtime channel API
   * Self-hosted mode doesn't support realtime subscriptions by default.
   * This provides a no-op implementation to prevent runtime errors.
   */
  channel: (name: string) => {
    console.warn(`[Self-Hosted] Realtime channels not supported. Channel "${name}" will be a no-op.`);
    
    const channelInstance: any = {
      _name: name,
      _callbacks: new Map<string, Function[]>(),
      
      on: (event: string, opts: any, callback?: Function) => {
        // Support both (event, callback) and (event, filter, callback) signatures
        const cb = typeof opts === 'function' ? opts : callback;
        if (cb) {
          const callbacks = channelInstance._callbacks.get(event) || [];
          callbacks.push(cb);
          channelInstance._callbacks.set(event, callbacks);
        }
        return channelInstance;
      },
      
      subscribe: (callback?: (status: string, err?: any) => void) => {
        // Simulate successful subscription
        if (callback) {
          setTimeout(() => callback('SUBSCRIBED'), 0);
        }
        return channelInstance;
      },
      
      unsubscribe: () => {
        channelInstance._callbacks.clear();
        return Promise.resolve();
      },
      
      send: (payload: { type: string; event: string; payload: any }) => {
        console.warn('[Self-Hosted] Realtime broadcast not supported:', payload);
        return Promise.resolve();
      },
    };
    
    return channelInstance;
  },
  
  /**
   * Remove a channel subscription
   */
  removeChannel: (channel: any) => {
    if (channel && typeof channel.unsubscribe === 'function') {
      return channel.unsubscribe();
    }
    return Promise.resolve();
  },
  
  /**
   * Remove all channel subscriptions
   */
  removeAllChannels: () => {
    return Promise.resolve();
  },
};

// Query builder that mimics Supabase's interface
function createQueryBuilder(table: string) {
  let query: any = {
    _table: table,
    _select: '*',
    _filters: [] as string[],
    _order: null as string | null,
    _limit: null as number | null,
    _single: false,
  };
  
  const builder = {
    select: (columns = '*') => {
      query._select = columns;
      return builder;
    },
    
    insert: (data: any) => {
      query._insertData = data;
      // Return a chainable object that supports .select()
      const insertBuilder = {
        select: (columns = '*') => {
          query._insertSelect = columns;
          return insertBuilder;
        },
        single: () => {
          query._single = true;
          return insertBuilder;
        },
        then: async (resolve: Function) => {
          const { data: result, error } = await apiRequest(`/api/${query._table}`, {
            method: 'POST',
            body: JSON.stringify(query._insertData),
          });
          // If select was called, return the full record
          resolve({ data: query._single ? result : (Array.isArray(result) ? result : [result]), error });
        },
      };
      return insertBuilder;
    },
    
    upsert: (data: any) => {
      query._upsertData = data;
      const upsertBuilder = {
        select: (columns = '*') => {
          query._upsertSelect = columns;
          return upsertBuilder;
        },
        single: () => {
          query._single = true;
          return upsertBuilder;
        },
        then: async (resolve: Function) => {
          // For upsert, try to update first, then insert if not found
          const { data: result, error } = await apiRequest(`/api/${query._table}`, {
            method: 'POST',
            body: JSON.stringify(query._upsertData),
          });
          resolve({ data: query._single ? result : (Array.isArray(result) ? result : [result]), error });
        },
      };
      return upsertBuilder;
    },
    
    update: (data: any) => {
      query._updateData = data;
      return builder;
    },
    
    delete: () => {
      query._delete = true;
      return builder;
    },
    
    eq: (column: string, value: any) => {
      query._filters.push(`${column}=${encodeURIComponent(value)}`);
      return builder;
    },
    
    neq: (column: string, value: any) => {
      query._filters.push(`${column}_ne=${encodeURIComponent(value)}`);
      return builder;
    },
    
    gt: (column: string, value: any) => {
      query._filters.push(`${column}_gt=${encodeURIComponent(value)}`);
      return builder;
    },
    
    gte: (column: string, value: any) => {
      query._filters.push(`${column}_gte=${encodeURIComponent(value)}`);
      return builder;
    },
    
    lt: (column: string, value: any) => {
      query._filters.push(`${column}_lt=${encodeURIComponent(value)}`);
      return builder;
    },
    
    lte: (column: string, value: any) => {
      query._filters.push(`${column}_lte=${encodeURIComponent(value)}`);
      return builder;
    },
    
    like: (column: string, pattern: string) => {
      query._filters.push(`${column}_like=${encodeURIComponent(pattern)}`);
      return builder;
    },
    
    ilike: (column: string, pattern: string) => {
      query._filters.push(`${column}_ilike=${encodeURIComponent(pattern)}`);
      return builder;
    },
    
    in: (column: string, values: any[]) => {
      query._filters.push(`${column}_in=${encodeURIComponent(values.join(','))}`);
      return builder;
    },
    
    order: (column: string, options?: { ascending?: boolean }) => {
      const dir = options?.ascending === false ? 'desc' : 'asc';
      query._order = `${column}:${dir}`;
      return builder;
    },
    
    limit: (count: number) => {
      query._limit = count;
      return builder;
    },
    
    single: () => {
      query._single = true;
      query._limit = 1;
      return builder;
    },
    
    maybeSingle: () => {
      query._single = true;
      query._limit = 1;
      return builder;
    },
    
    then: async (resolve: Function) => {
      const result = await executeQuery(query);
      resolve(result);
    },
  };
  
  return builder;
}

async function executeQuery(query: any) {
  const params = new URLSearchParams();
  
  if (query._select && query._select !== '*') {
    params.set('_select', query._select);
  }
  
  query._filters.forEach((f: string) => {
    const [key, value] = f.split('=');
    params.set(key, value);
  });
  
  if (query._order) {
    params.set('_sort', query._order);
  }
  
  if (query._limit) {
    params.set('_limit', String(query._limit));
  }
  
  const url = `/api/${query._table}${params.toString() ? '?' + params.toString() : ''}`;
  
  if (query._delete) {
    const { data, error } = await apiRequest(url, { method: 'DELETE' });
    return { data, error };
  }
  
  if (query._updateData) {
    const { data, error } = await apiRequest(url, {
      method: 'PATCH',
      body: JSON.stringify(query._updateData),
    });
    return { data, error };
  }
  
  const { data, error } = await apiRequest(url);
  
  if (query._single && Array.isArray(data)) {
    return { data: data[0] || null, error };
  }
  
  return { data, error };
}

export default supabase;
