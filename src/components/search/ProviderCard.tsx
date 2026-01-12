import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Home as HomeIcon, ChevronRight } from 'lucide-react';
import type { Provider } from '@/types';

interface ProviderCardProps {
  provider: Provider;
  distance?: number; // en km
}

/**
 * ProviderCard : carte prestataire cliquable
 * Affiche rating, distance, services, prix
 */
export const ProviderCard = ({ provider, distance }: ProviderCardProps) => {
  const navigate = useNavigate();

  const mainServices = provider.services.slice(0, 3);
  const minPrice = Math.min(...provider.services.map((s) => s.priceFrom));

  return (
    <div
      onClick={() => navigate(`/providers/${provider.id}`)}
      className="rounded-2xl bg-[#262626] p-4 shadow-lg cursor-pointer hover:bg-[#2d2d2d] transition-all active:scale-[0.98] space-y-3"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/providers/${provider.id}`);
        }
      }}
    >
      {/* Header: Nom + Note */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          {provider.logoUrl && (
            <div className="w-12 h-12 rounded-lg bg-[#1a1a1a] border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
              <img 
                src={provider.logoUrl} 
                alt={`${provider.name} logo`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate">{provider.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-semibold">{provider.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-gray-400">({provider.ratingCount})</span>
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
      </div>

      {/* Description */}
      {provider.description && (
        <p className="text-sm text-gray-400 line-clamp-2">{provider.description}</p>
      )}

      {/* Distance */}
      {distance !== undefined && distance !== Infinity && (
        <div className="flex items-center gap-1 text-sm text-gray-300">
          <MapPin className="w-4 h-4" />
          <span>{distance.toFixed(1)} km</span>
        </div>
      )}

      {/* Badge À domicile */}
      {provider.atClientHome && (
        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-accent/20 text-accent text-xs font-medium">
          <HomeIcon className="w-3 h-3" />
          À domicile
        </div>
      )}

      {/* Services */}
      <div className="space-y-1">
        <p className="text-xs text-gray-400">Services proposés</p>
        <div className="flex flex-wrap gap-1">
          {mainServices.map((service) => (
            <span
              key={service.slug}
              className="px-2 py-1 rounded-lg bg-[#1a1a1a] text-xs text-gray-300"
            >
              {service.label}
            </span>
          ))}
          {provider.services.length > 3 && (
            <span className="px-2 py-1 rounded-lg bg-[#1a1a1a] text-xs text-gray-400">
              +{provider.services.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Prix */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <span className="text-sm text-gray-400">À partir de</span>
        <span className="text-lg font-bold text-accent">{minPrice}€</span>
      </div>
    </div>
  );
};
