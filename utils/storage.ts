import { User, CartItem } from '../types';

const KEYS = {
  USER: 'lumiere_user',
  TOKEN: 'lumiere_token',
  CART: 'lumiere_cart',
};

/**
 * Storage Adapter
 * Pure data layer. Should NOT contain business logic.
 * Consumed strictly by Context Providers (AuthContext, CartContext).
 */
export const storage = {
  // --- Token Management ---
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(KEYS.TOKEN);
  },

  setToken: (token: string) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(KEYS.TOKEN, token);
  },

  removeToken: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(KEYS.TOKEN);
  },

  // --- User Profile Management ---
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    try {
      const data = localStorage.getItem(KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setUser: (user: User) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user', e);
    }
  },

  removeUser: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(KEYS.USER);
  },

  // --- Cart Management ---
  getCart: (): CartItem[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(KEYS.CART);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  setCart: (cart: CartItem[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(KEYS.CART, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart', e);
    }
  },

  removeCart: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(KEYS.CART);
  },

  // --- Global ---
  clearAll: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.TOKEN);
    localStorage.removeItem(KEYS.CART);
  }
};