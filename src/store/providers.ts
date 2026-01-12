import { create } from 'zustand';
import type { Provider, SearchFilters, BookingDraft } from '@/types';

interface ProvidersState {
  providers: Provider[];
  filters: SearchFilters;
  booking?: BookingDraft;
  setFilters: (patch: Partial<SearchFilters>) => void;
  setUserLocation: (lat: number, lng: number) => void;
  setProviders: (data: Provider[]) => void;
  startBooking: (providerId: string) => void;
  updateBooking: (patch: Partial<BookingDraft>) => void;
  clearBooking: () => void;
  resetFilters: () => void;
}

const defaultFilters: SearchFilters = {
  useGeolocation: false,
  services: [],
  atClientHome: undefined,
};

/**
 * Store Zustand pour la recherche de prestataires et réservations
 */
export const useProviders = create<ProvidersState>((set) => ({
  providers: [],
  filters: defaultFilters,
  booking: undefined,

  setFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch },
    })),

  setUserLocation: (lat, lng) =>
    set((state) => ({
      filters: {
        ...state.filters,
        useGeolocation: true,
        userLat: lat,
        userLng: lng,
      },
    })),

  setProviders: (data) => set({ providers: data }),

  startBooking: (providerId) =>
    set({ booking: { providerId } }),

  updateBooking: (patch) =>
    set((state) =>
      state.booking
        ? { booking: { ...state.booking, ...patch } }
        : state
    ),

  clearBooking: () => set({ booking: undefined }),

  resetFilters: () => set({ filters: defaultFilters }),
}));
