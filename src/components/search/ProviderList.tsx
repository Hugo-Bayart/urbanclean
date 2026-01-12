import { useMemo } from 'react';
import { useProviders } from '@/store/providers';
import { haversineKm } from '@/lib/geo';
import { ProviderCard } from './ProviderCard';
import type { Provider } from '@/types';

interface ProviderWithDistance extends Provider {
  distance: number;
}

/**
 * ProviderList : liste filtrée et triée de prestataires
 * Tri par distance puis note
 */
export const ProviderList = () => {
  const { providers, filters } = useProviders();

  const filteredAndSorted = useMemo(() => {
    let results = providers;

    // Filtre services (AU MOINS un service correspondant)
    if (filters.services.length > 0) {
      results = results.filter((provider) =>
        provider.services.some((s) => filters.services.includes(s.slug))
      );
    }

    // Filtre à domicile
    if (filters.atClientHome !== undefined) {
      results = results.filter(
        (provider) => provider.atClientHome === filters.atClientHome
      );
    }

    // Calcul distance et transformation
    const withDistance: ProviderWithDistance[] = results.map((provider) => {
      let distance = Infinity;

      if (
        filters.useGeolocation &&
        filters.userLat !== undefined &&
        filters.userLng !== undefined &&
        provider.lat !== undefined &&
        provider.lng !== undefined
      ) {
        distance = haversineKm(
          filters.userLat,
          filters.userLng,
          provider.lat,
          provider.lng
        );
      }

      return { ...provider, distance };
    });

    // Tri : distance ASC, puis rating DESC, puis ratingCount DESC
    withDistance.sort((a, b) => {
      // Priorité 1 : distance
      if (a.distance !== b.distance) {
        return a.distance - b.distance;
      }
      // Priorité 2 : rating
      if (a.rating !== b.rating) {
        return b.rating - a.rating;
      }
      // Priorité 3 : nombre d'avis
      return b.ratingCount - a.ratingCount;
    });

    return withDistance;
  }, [providers, filters]);

  if (filteredAndSorted.length === 0) {
    return (
      <div className="text-center py-12 space-y-3">
        <p className="text-gray-400">Aucun prestataire trouvé</p>
        <p className="text-sm text-gray-500">
          Essayez de modifier vos filtres de recherche
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        {filteredAndSorted.length} prestataire{filteredAndSorted.length > 1 ? 's' : ''} trouvé{filteredAndSorted.length > 1 ? 's' : ''}
      </p>
      <div className="grid gap-3">
        {filteredAndSorted.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            distance={provider.distance !== Infinity ? provider.distance : undefined}
          />
        ))}
      </div>
    </div>
  );
};
