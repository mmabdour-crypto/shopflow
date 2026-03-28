import { create } from 'zustand';
import { AuthResponse } from '@/types';
import Cookies from 'js-cookie';
import api, { clearTokens } from '@/lib/api';

interface AuthStore {
  user: Omit<AuthResponse, 'accessToken' | 'refreshToken' | 'tokenType'> | null;
  isAuthenticated: boolean;
  login: (data: AuthResponse) => void;
  logout: () => Promise<void>;
  initFromCookies: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,

  login: (data: AuthResponse) => {
    Cookies.set('accessToken', data.accessToken, { secure: true, sameSite: 'strict', expires: 1 });
    Cookies.set('refreshToken', data.refreshToken, { secure: true, sameSite: 'strict', expires: 7 });
    const user = { userId: data.userId, email: data.email, prenom: data.prenom, nom: data.nom, role: data.role };
    Cookies.set('user', JSON.stringify(user), { expires: 7 });
    set({ user, isAuthenticated: true });
  },

  logout: async () => {
    try { await api.post('/api/auth/logout'); } catch {}
    clearTokens();
    set({ user: null, isAuthenticated: false });
  },

  initFromCookies: () => {
    const raw = Cookies.get('user');
    const token = Cookies.get('accessToken');
    if (raw && token) {
      try {
        const user = JSON.parse(raw);
        set({ user, isAuthenticated: true });
      } catch {}
    }
  },
}));
