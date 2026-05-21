import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      login: (access, refresh) => set({ token: access, refreshToken: refresh, isAuthenticated: true }),
      logout: () => set({ token: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: 'proxen-auth-storage',
    }
  )
);
