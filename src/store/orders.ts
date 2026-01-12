import { create } from 'zustand';
import type { Order, CleaningDetails } from '@/types';

/**
 * Génère un ID simple (alternative à nanoid si pas installé)
 */
function generateId() {
  return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

interface OrdersState {
  orders: Order[];
  createOrder: (payload: {
    providerId: string;
    providerName?: string;
    clientName?: string;
    serviceSlug?: string;
    serviceLabel?: string;
    slot: string;
    cleaning: CleaningDetails;
    basePrice?: number;
  }) => Order;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  getOrderById: (id: string) => Order | undefined;
  getClientOrders: (clientName?: string) => Order[];
  getProviderOrders: (providerId: string) => Order[];
}

// Commandes de test pour démonstration
const mockOrders: Order[] = [
  {
    id: 'order_test_1',
    providerId: 'provider-mock',
    providerName: 'CleanPro',
    clientName: 'Marie Dubois',
    serviceSlug: 'nettoyage-complet',
    serviceLabel: 'Nettoyage complet',
    slot: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // Dans 2h
    cleaning: {
      objectType: 'vehicle',
      vehicleMake: 'Peugeot',
      vehicleModel: '208',
      vehicleYear: '2020',
      dirtiness: 'heavy',
      notes: 'Vomi sur les sièges arrière, besoin d\'un nettoyage en profondeur. Merci de prévoir des produits adaptés.',
    },
    basePrice: 80,
    extraFee: 0,
    totalPrice: 80,
    status: 'pending-provider-confirmation',
    conversationId: 'conv_order_test_1',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // Il y a 15 min
    updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'order_test_2',
    providerId: 'provider-mock',
    providerName: 'CleanPro',
    clientName: 'Pierre Martin',
    serviceSlug: 'nettoyage-complet',
    serviceLabel: 'Nettoyage appartement',
    slot: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Demain
    cleaning: {
      objectType: 'apartment',
      surfaceM2: 65,
      dirtiness: 'normal',
      notes: 'Appartement 2 pièces, nettoyage après déménagement.',
    },
    basePrice: 120,
    extraFee: 0,
    totalPrice: 120,
    status: 'confirmed',
    conversationId: 'conv_order_test_2',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Il y a 2h
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // Il y a 1h
  },
  {
    id: 'order_test_3',
    providerId: 'provider-mock',
    providerName: 'CleanPro',
    clientName: 'Sophie Laurent',
    serviceSlug: 'interieur',
    serviceLabel: 'Lavage intérieur',
    slot: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // Dans 4h
    cleaning: {
      objectType: 'vehicle',
      vehicleMake: 'Renault',
      vehicleModel: 'Clio',
      vehicleYear: '2019',
      dirtiness: 'light',
      notes: 'Simple lavage intérieur, véhicule récent et bien entretenu.',
    },
    basePrice: 45,
    extraFee: 0,
    totalPrice: 45,
    status: 'in-progress',
    conversationId: 'conv_order_test_3',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  // Commandes pour Alex (client par défaut)
  {
    id: 'order_test_4',
    providerId: '2',
    providerName: 'ShineAuto',
    clientName: 'Alex',
    serviceSlug: 'nettoyage-complet',
    serviceLabel: 'Nettoyage complet voiture',
    slot: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // Dans 6h
    cleaning: {
      objectType: 'vehicle',
      vehicleMake: 'BMW',
      vehicleModel: 'Serie 3',
      vehicleYear: '2022',
      dirtiness: 'normal',
      notes: 'Véhicule de fonction, nettoyage mensuel habituel.',
    },
    basePrice: 95,
    extraFee: 0,
    totalPrice: 95,
    status: 'pending-provider-confirmation',
    conversationId: 'conv_order_test_4',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'order_test_5',
    providerId: '1',
    providerName: 'Clean&Co',
    clientName: 'Alex',
    serviceSlug: 'vitres',
    serviceLabel: 'Nettoyage vitres maison',
    slot: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // Dans 2 jours
    cleaning: {
      objectType: 'house',
      surfaceM2: 120,
      dirtiness: 'normal',
      notes: 'Maison avec grandes baies vitrées, prévoir échelle.',
    },
    basePrice: 150,
    extraFee: 20,
    totalPrice: 170,
    status: 'confirmed',
    conversationId: 'conv_order_test_5',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
];

export const useOrders = create<OrdersState>((set, get) => ({
  orders: [...mockOrders],
  
  createOrder: (payload) => {
    const id = generateId();
    const conversationId = `conv_${id}`;
    const now = new Date().toISOString();
    const basePrice = payload.basePrice ?? 0;
    
    const order: Order = {
      id,
      conversationId,
      status: 'pending-provider-confirmation',
      extraFee: 0,
      totalPrice: basePrice,
      createdAt: now,
      updatedAt: now,
      ...payload,
      basePrice,
    };
    
    set((s) => ({ orders: [order, ...s.orders] }));
    return order;
  },
  
  updateOrder: (id, patch) =>
    set((s) => ({
      orders: s.orders.map((o) =>
        o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o
      ),
    })),
  
  getOrderById: (id) => get().orders.find((o) => o.id === id),
  
  getClientOrders: (clientName) =>
    get().orders.filter((o) => !clientName || o.clientName === clientName),
  
  getProviderOrders: (providerId) =>
    get().orders.filter((o) => o.providerId === providerId),
}));
