import { projectId, publicAnonKey } from './supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-17981793`;

// Store auth token in memory
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = () => authToken;

const getHeaders = (requireAuth = false) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (requireAuth && authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  } else if (!requireAuth) {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  return headers;
};

// ============================================
// AUTH API
// ============================================

export const authAPI = {
  register: async (userData: {
    email: string;
    password: string;
    name: string;
    role: string;
    skill?: string;
    experience?: string;
    fee?: string;
    location?: string;
    bio?: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Registration failed');
    }

    return data;
  },

  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    // Store the token
    if (data.access_token) {
      setAuthToken(data.access_token);
    }

    return data;
  }
};

// ============================================
// TRAINER API
// ============================================

export const trainerAPI = {
  getAll: async (filters?: { skill?: string; search?: string }) => {
    const params = new URLSearchParams();
    if (filters?.skill) params.append('skill', filters.skill);
    if (filters?.search) params.append('search', filters.search);

    const url = `${API_BASE_URL}/trainers${params.toString() ? `?${params.toString()}` : ''}`;
    
    const response = await fetch(url, {
      headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      // Detect common server-side initialization error and surface helpful guidance
      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table 'public.trainers'")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to continue.');
      }

      throw new Error(data.error || 'Failed to fetch trainers');
    }

    return data.trainers;
  },

  getById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/trainers/${id}`, {
      headers: getHeaders()
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch trainer');
    }

    return data.trainer;
  },

  update: async (id: string, updates: any) => {
    const response = await fetch(`${API_BASE_URL}/trainers/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(updates)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to update trainer');
    }

    return data.trainer;
  }
};

// ============================================
// AVAILABILITY API
// ============================================

export const availabilityAPI = {
  add: async (availability: {
    trainer_id: string;
    date: string;
    start_time: string;
    end_time: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/availability`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(availability)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to add availability.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to add availability');
    }

    return data.availability;
  },

  getByTrainer: async (trainerId: string) => {
    const response = await fetch(`${API_BASE_URL}/availability/${trainerId}`, {
      headers: getHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to view availability.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to fetch availability');
    }

    return data.availability;
  },

  delete: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/availability/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to delete availability.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to delete availability');
    }

    return data;
  }
};

// ============================================
// BOOKING API
// ============================================

export const bookingAPI = {
  create: async (booking: {
    trainer_id: string;
    date: string;
    time: string;
    skill: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(booking)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to create a booking.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to create booking');
    }

    return data.booking;
  },

  getUserBookings: async () => {
    const response = await fetch(`${API_BASE_URL}/bookings/user`, {
      headers: getHeaders(true)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to view your bookings.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to fetch bookings');
    }

    return data.bookings;
  },

  getTrainerBookings: async (trainerId: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/trainer/${trainerId}`, {
      headers: getHeaders(true)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to view trainer bookings.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to fetch bookings');
    }

    return data.bookings;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify({ status })
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to update booking status.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to update booking');
    }

    return data.booking;
  },

  cancel: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to cancel bookings.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to cancel booking');
    }

    return data.booking;
  }
};

// ============================================
// STATS API
// ============================================

export const statsAPI = {
  getTrainerStats: async (trainerId: string) => {
    const response = await fetch(`${API_BASE_URL}/stats/trainer/${trainerId}`, {
      headers: getHeaders(true)
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: please sign in to view trainer stats.');
      }

      if (data?.error && typeof data.error === 'string' && data.error.includes("Could not find the table")) {
        throw new Error('Database not initialized: run the SQL in src/supabase/functions/server/init-db.tsx in your Supabase dashboard.');
      }

      throw new Error(data.error || 'Failed to fetch stats');
    }

    return data.stats;
  }
};
