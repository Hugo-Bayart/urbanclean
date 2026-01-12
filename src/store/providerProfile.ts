import { create } from 'zustand';
import type { ProviderProfileConfig, SimpleService, BusinessHours, Weekday, BusinessDay } from '@/types';

/**
 * Store pour le profil prestataire (côté provider)
 * Version refactorisée avec horaires hebdomadaires et services simples
 */

const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  mon: { closed: false, open: '09:00', close: '18:00' },
  tue: { closed: false, open: '09:00', close: '18:00' },
  wed: { closed: false, open: '09:00', close: '18:00' },
  thu: { closed: false, open: '09:00', close: '18:00' },
  fri: { closed: false, open: '09:00', close: '18:00' },
  sat: { closed: false, open: '10:00', close: '16:00' },
  sun: { closed: true },
};

const initialProfile: ProviderProfileConfig = {
  companyName: '',
  description: '',
  logoUrl: '',
  address: '',
  lat: undefined,
  lng: undefined,
  atClientHome: false,
  coverageKm: undefined,
  services: [],
  businessHours: DEFAULT_BUSINESS_HOURS,
  closedExceptions: [],
  paymentMethods: ['in-app', 'onsite-cash'],
};

interface ProviderProfileStore {
  profile: ProviderProfileConfig;
  
  // Actions de base
  setCompanyName: (name: string) => void;
  setDescription: (description: string) => void;
  setLogoUrl: (url: string) => void;
  setAddress: (address: string) => void;
  setCoordinates: (lat: number, lng: number) => void;
  setAtClientHome: (value: boolean) => void;
  setCoverageKm: (km: number) => void;
  
  // Services (version simple)
  addService: (service: Omit<SimpleService, 'id'>) => void;
  updateService: (id: string, patch: Partial<Omit<SimpleService, 'id'>>) => void;
  removeService: (id: string) => void;
  
  // Horaires hebdomadaires
  updateBusinessDay: (weekday: Weekday, patch: Partial<BusinessDay>) => void;
  
  // Fermetures exceptionnelles
  toggleClosedException: (dateISOyyyyMMdd: string) => void;
  
  // Payment methods
  togglePaymentMethod: (method: 'in-app' | 'onsite-cash' | 'onsite-card') => void;
  
  // Persistence
  loadFromStorage: () => void;
  saveToStorage: () => void;
  resetProfile: () => void;
}

const STORAGE_KEY = 'uberclean_provider_profile';

export const useProviderProfile = create<ProviderProfileStore>((set) => ({
  profile: initialProfile,
  
  setCompanyName: (name) => set((state) => ({ 
    profile: { ...state.profile, companyName: name } 
  })),
  
  setDescription: (description) => set((state) => ({
    profile: { ...state.profile, description }
  })),
  
  setLogoUrl: (url) => set((state) => ({
    profile: { ...state.profile, logoUrl: url }
  })),
  
  setAddress: (address) => set((state) => ({ 
    profile: { ...state.profile, address } 
  })),
  
  setCoordinates: (lat, lng) => set((state) => ({ 
    profile: { ...state.profile, lat, lng } 
  })),
  
  setAtClientHome: (value) => set((state) => ({ 
    profile: { ...state.profile, atClientHome: value } 
  })),
  
  setCoverageKm: (km) => set((state) => ({
    profile: { ...state.profile, coverageKm: km }
  })),
  
  // Services (version simple avec UUID)
  addService: (service) => set((state) => {
    const newService: SimpleService = {
      id: crypto.randomUUID(),
      ...service,
    };
    return {
      profile: {
        ...state.profile,
        services: [...state.profile.services, newService],
      },
    };
  }),
  
  updateService: (id, patch) => set((state) => ({
    profile: {
      ...state.profile,
      services: state.profile.services.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    },
  })),
  
  removeService: (id) => set((state) => ({
    profile: {
      ...state.profile,
      services: state.profile.services.filter((s) => s.id !== id),
    },
  })),
  
  // Horaires hebdomadaires
  updateBusinessDay: (weekday, patch) => set((state) => ({
    profile: {
      ...state.profile,
      businessHours: {
        ...state.profile.businessHours,
        [weekday]: {
          ...state.profile.businessHours[weekday],
          ...patch,
        },
      },
    },
  })),
  
  // Fermetures exceptionnelles
  toggleClosedException: (dateISOyyyyMMdd) => set((state) => {
    const exists = state.profile.closedExceptions.includes(dateISOyyyyMMdd);
    return {
      profile: {
        ...state.profile,
        closedExceptions: exists
          ? state.profile.closedExceptions.filter((d) => d !== dateISOyyyyMMdd)
          : [...state.profile.closedExceptions, dateISOyyyyMMdd].sort(),
      },
    };
  }),
  
  // Payment methods
  togglePaymentMethod: (method) => set((state) => {
    const exists = state.profile.paymentMethods.includes(method);
    return {
      profile: {
        ...state.profile,
        paymentMethods: exists
          ? state.profile.paymentMethods.filter((m) => m !== method)
          : [...state.profile.paymentMethods, method],
      },
    };
  }),
  
  // Persistence
  loadFromStorage: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ProviderProfileConfig;
        set({ profile: { ...initialProfile, ...parsed } });
      }
    } catch (error) {
      console.error('Failed to load profile from storage:', error);
    }
  },
  
  saveToStorage: () => {
    try {
      const { profile } = useProviderProfile.getState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save profile to storage:', error);
    }
  },
  
  resetProfile: () => set({ profile: initialProfile }),
}));
