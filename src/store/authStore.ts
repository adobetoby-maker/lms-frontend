import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

// Load initial state from localStorage
const storedToken = localStorage.getItem('lms_token');
const storedUserRaw = localStorage.getItem('lms_user');
let storedUser: User | null = null;
try {
  if (storedUserRaw) {
    storedUser = JSON.parse(storedUserRaw) as User;
  }
} catch {
  storedUser = null;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: storedUser,
  token: storedToken,
  isAuthenticated: !!(storedToken && storedUser),

  setAuth: (user: User, token: string) => {
    localStorage.setItem('lms_token', token);
    localStorage.setItem('lms_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
