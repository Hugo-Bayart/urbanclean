/**
 * Utilitaires de géolocalisation
 */

/**
 * Calcule la distance en kilomètres entre deux points GPS
 * Utilise la formule de Haversine
 */
export function haversineKm(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371; // Rayon de la Terre en km

  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Génère un lien vers Google Maps avec coordonnées
 */
export function toMapsUrl(lat: number, lng: number, address?: string): string {
  if (address) {
    return `https://maps.google.com/?q=${encodeURIComponent(address)}`;
  }
  return `https://maps.google.com/?q=${lat},${lng}`;
}
