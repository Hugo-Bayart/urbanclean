import { useState } from 'react';
import { MapPin, RotateCcw, Home } from 'lucide-react';
import { useProviders } from '@/store/providers';
import type { ServiceSlug } from '@/types';
import { Card } from '@/components/Card';

const availableServices: { slug: ServiceSlug; label: string }[] = [
  { slug: 'nettoyage-complet', label: 'Nettoyage complet' },
  { slug: 'interieur', label: 'Intérieur' },
  { slug: 'exterieur', label: 'Extérieur' },
  { slug: 'vitres', label: 'Vitres' },
  { slug: 'repassage', label: 'Repassage' },
];

/**
 * SearchFilters : filtres de recherche de prestataires
 * Géolocalisation, services, à domicile
 */
export const SearchFilters = () => {
  const { filters, setFilters, setUserLocation, resetFilters } = useProviders();
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Géolocalisation non disponible');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation(position.coords.latitude, position.coords.longitude);
        setGeoLoading(false);
      },
      (error) => {
        setGeoError('Impossible d\'accéder à votre position');
        setGeoLoading(false);
        console.error('Geolocation error:', error);
      }
    );
  };

  const toggleService = (slug: ServiceSlug) => {
    const current = filters.services;
    const updated = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    setFilters({ services: updated });
  };

  const setAtClientHome = (value: boolean | undefined) => {
    setFilters({ atClientHome: value });
  };

  return (
    <div className="space-y-4">
      {/* Géolocalisation */}
      <Card>
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent" />
            Localisation
          </h3>
          <button
            onClick={handleGeolocation}
            disabled={geoLoading || filters.useGeolocation}
            className={`w-full py-3 rounded-xl font-medium transition-all ${
              filters.useGeolocation
                ? 'bg-accent/20 text-accent cursor-not-allowed'
                : 'bg-accent text-white hover:bg-accent/90'
            }`}
          >
            {geoLoading ? 'Localisation...' : filters.useGeolocation ? '✓ Position activée' : 'Utiliser ma position'}
          </button>
          {geoError && (
            <p className="text-sm text-red-400">{geoError}</p>
          )}
        </div>
      </Card>

      {/* Services */}
      <Card>
        <div className="space-y-3">
          <h3 className="font-semibold">Services recherchés</h3>
          <div className="grid grid-cols-2 gap-2">
            {availableServices.map((service) => (
              <button
                key={service.slug}
                onClick={() => toggleService(service.slug)}
                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                  filters.services.includes(service.slug)
                    ? 'bg-accent text-white'
                    : 'bg-[#262626] text-gray-300 hover:bg-[#2d2d2d]'
                }`}
              >
                {service.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* À domicile */}
      <Card>
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Home className="w-5 h-5 text-accent" />
            Service à domicile
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setAtClientHome(undefined)}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                filters.atClientHome === undefined
                  ? 'bg-accent text-white'
                  : 'bg-[#262626] text-gray-300 hover:bg-[#2d2d2d]'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setAtClientHome(true)}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                filters.atClientHome === true
                  ? 'bg-accent text-white'
                  : 'bg-[#262626] text-gray-300 hover:bg-[#2d2d2d]'
              }`}
            >
              Oui
            </button>
            <button
              onClick={() => setAtClientHome(false)}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                filters.atClientHome === false
                  ? 'bg-accent text-white'
                  : 'bg-[#262626] text-gray-300 hover:bg-[#2d2d2d]'
              }`}
            >
              Non
            </button>
          </div>
        </div>
      </Card>

      {/* Réinitialiser */}
      <button
        onClick={resetFilters}
        className="w-full py-3 rounded-xl font-medium bg-[#262626] text-gray-300 hover:bg-[#2d2d2d] transition-all flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        Réinitialiser les filtres
      </button>
    </div>
  );
};
