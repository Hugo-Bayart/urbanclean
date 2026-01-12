/**
 * Types pour le système de recherche et réservation
 */

export type ServiceSlug = 
  | 'nettoyage-complet' 
  | 'repassage' 
  | 'vitres' 
  | 'interieur' 
  | 'exterieur';

export interface Service {
  slug: ServiceSlug;
  label: string;
  priceFrom: number;
}

// ========== Nouveaux types pour configuration prestataire ==========

export type Weekday = 'mon'|'tue'|'wed'|'thu'|'fri'|'sat'|'sun';

export interface SimpleService {
  id: string;            // uuid
  title: string;         // libre : écrit par le prestataire
  durationMin: number;   // durée du service en minutes
  priceFrom?: number;    // optionnel
}

export interface BusinessDay {
  closed: boolean;
  open?: string;   // "HH:MM" en heure locale
  close?: string;  // "HH:MM" en heure locale
  lunchStart?: string; // "HH:MM" optionnel - début pause déjeuner
  lunchEnd?: string;   // "HH:MM" optionnel - fin pause déjeuner
}

export type BusinessHours = Record<Weekday, BusinessDay>;

export interface ProviderProfileConfig {
  companyName: string;
  description?: string;
  logoUrl?: string;
  address?: string;
  lat?: number;
  lng?: number;
  atClientHome: boolean;
  coverageKm?: number;

  services: SimpleService[];      // simplifié (titre libre + durée)
  businessHours: BusinessHours;   // horaires hebdo récurrents
  closedExceptions: string[];     // dates "YYYY-MM-DD" fermées exceptionnellement

  paymentMethods: ('in-app'|'onsite-cash'|'onsite-card')[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Provider {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  rating: number;        // 0..5
  ratingCount: number;
  lat?: number;
  lng?: number;
  address?: string;
  atClientHome: boolean; // se déplace chez le client ?
  services: Service[];
  reviews: Review[];
  slots: string[];       // ISO strings de créneaux disponibles
}

export interface SearchFilters {
  useGeolocation: boolean;
  userLat?: number;
  userLng?: number;
  services: ServiceSlug[]; // multi-sélection
  atClientHome?: boolean;  // undefined = indifférent
}

export interface BookingDraft {
  providerId: string;
  slot?: string;              // ISO
  serviceSlug?: ServiceSlug;
  paymentMethod?: 'in-app' | 'onsite';
}

// ========== Types pour commandes et chat ==========

export type CleaningObjectType = 'vehicle' | 'house' | 'apartment' | 'office' | 'other';

export type DirtinessLevel = 'light' | 'normal' | 'heavy' | 'extreme';

export interface CleaningDetails {
  objectType: CleaningObjectType;
  surfaceM2?: number;      // pour maison/appart/bureau
  vehicleMake?: string;    // pour véhicule
  vehicleModel?: string;   // pour véhicule
  vehicleYear?: string;    // optionnel
  customLabel?: string;    // si objectType === 'other'
  dirtiness: DirtinessLevel;
  notes?: string;          // commentaire libre (ex: "vomis sur les sièges arrière")
}

export type OrderStatus =
  | 'pending-provider-confirmation'
  | 'confirmed'
  | 'in-progress'
  | 'done'
  | 'cancelled';

export interface Order {
  id: string;
  providerId: string;
  providerName?: string;
  clientName?: string;

  serviceSlug?: string;
  serviceLabel?: string;

  slot: string;            // ISO date/heure choisie
  cleaning: CleaningDetails;

  basePrice?: number;      // prix estimé de base (ex: service.priceFrom)
  extraFee?: number;       // supplément ajouté par le prestataire
  totalPrice?: number;     // basePrice + extraFee

  status: OrderStatus;
  conversationId: string;

  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderRole: 'client' | 'provider' | 'system';
  text: string;
  createdAt: string;
}
