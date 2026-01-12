import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'guest' | 'client' | 'provider';

interface User {
  id?: string;
  name?: string;
  email?: string;
  role: UserRole;
}

interface AuthState {
  user: User;
  isAuthenticated: boolean;
  devMode: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string, role: 'client' | 'provider') => Promise<{ success: boolean; error?: string }>;
  loginAsClient: (name?: string) => void;
  loginAsProvider: (name?: string) => void;
  logout: () => void;
  toggleDevMode: (value?: boolean) => void;
}

// Mock database pour stocker les utilisateurs
const mockUsersDB: Array<{ email: string; password: string; name: string; role: 'client' | 'provider'; id: string }> = [];

/**
 * Store Zustand pour gérer l'authentification
 * Persiste les données dans localStorage
 * Gère login/signup avec email/password
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: {
        role: 'guest',
      },
      isAuthenticated: false,
      devMode: false,

      login: async (email: string, password: string) => {
        // Simuler un délai réseau
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Chercher l'utilisateur dans la DB mock
        const foundUser = mockUsersDB.find(
          (u) => u.email === email && u.password === password
        );

        if (!foundUser) {
          return { success: false, error: 'Email ou mot de passe incorrect' };
        }

        // Connexion réussie
        set({
          user: {
            id: foundUser.id,
            email: foundUser.email,
            name: foundUser.name,
            role: foundUser.role,
          },
          isAuthenticated: true,
        });

        return { success: true };
      },

      signup: async (email: string, password: string, name: string, role: 'client' | 'provider') => {
        // Simuler un délai réseau
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Vérifier si l'email existe déjà
        const existingUser = mockUsersDB.find((u) => u.email === email);
        if (existingUser) {
          return { success: false, error: 'Cet email est déjà utilisé' };
        }

        // Créer le nouvel utilisateur
        const newUser = {
          id: `${role}-${Date.now()}`,
          email,
          password,
          name,
          role,
        };

        mockUsersDB.push(newUser);

        // Auto-login après inscription
        set({
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
          },
          isAuthenticated: true,
        });

        return { success: true };
      },

      loginAsClient: (name = 'Alex') => {
        set({
          user: {
            id: 'client-' + Date.now(),
            name,
            email: 'alex@test.com',
            role: 'client',
          },
          isAuthenticated: true,
        });
      },

      loginAsProvider: (name = 'Pro User') => {
        set({
          user: {
            id: 'provider-' + Date.now(),
            name,
            email: 'pro@test.com',
            role: 'provider',
          },
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          user: {
            role: 'guest',
          },
          isAuthenticated: false,
        });
      },

      toggleDevMode: (value) => {
        set((state) => ({
          devMode: value !== undefined ? value : !state.devMode,
        }));
      },
    }),
    {
      name: 'urbanclean-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
