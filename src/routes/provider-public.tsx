import { useParams, useNavigate } from 'react-router-dom';
import { useProviders } from '@/store/providers';
import { Star, MapPin, Home as HomeIcon, Navigation, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { toMapsUrl } from '@/lib/geo';

/**
 * Page ProviderPublic : fiche détaillée d'un prestataire
 * Accessible à tous (route publique)
 */
export default function ProviderPublicPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const providers = useProviders((state) => state.providers);

  const provider = providers.find((p) => p.id === id);

  if (!provider) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center space-y-4">
        <p className="text-gray-400">Prestataire introuvable</p>
        <Button onClick={() => navigate('/client/search')} variant="ghost">
          Retour à la recherche
        </Button>
      </div>
    );
  }

  const mapsUrl = provider.lat && provider.lng
    ? toMapsUrl(provider.lat, provider.lng, provider.address)
    : null;

  return (
    <div className="pb-28">
      {/* Header fixe */}
      <div className="sticky top-0 z-40 bg-black/70 backdrop-blur-lg border-b border-white/5 -mx-4">
        <div className="h-14 flex items-center px-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-lg font-semibold text-center pr-8">
            {provider.name}
          </h1>
        </div>
      </div>

      <div className="px-4 pt-2 space-y-6">
        {/* Note globale */}
        <Card className="space-y-3">
          <div className="flex items-start gap-4">
            {provider.logoUrl && (
              <div className="w-20 h-20 rounded-xl bg-[#1a1a1a] border border-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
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
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{provider.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Star className="w-5 h-5 fill-current" />
                      <span className="text-xl font-bold">{provider.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-gray-400">({provider.ratingCount} avis)</span>
                  </div>
                </div>
                {provider.atClientHome && (
                  <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-accent/20 text-accent text-sm font-medium">
                    <HomeIcon className="w-4 h-4" />
                    À domicile
                  </div>
                )}
              </div>
            </div>
          </div>
          {provider.description && (
            <div className="pt-3 border-t border-white/5">
              <p className="text-sm text-gray-300 leading-relaxed">{provider.description}</p>
            </div>
          )}
        </Card>

        {/* Adresse */}
        {provider.address && (
          <Card>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-1">
                <h3 className="font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent" />
                  Adresse
                </h3>
                <p className="text-sm text-gray-300 ml-7">{provider.address}</p>
              </div>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-accent/10 text-accent text-sm font-medium hover:bg-accent/20 transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  Itinéraire
                </a>
              )}
            </div>
          </Card>
        )}

        {/* Services proposés */}
        <Card>
          <div className="space-y-3">
            <h3 className="font-semibold">Services proposés</h3>
            <div className="space-y-2">
              {provider.services.map((service) => (
                <div
                  key={service.slug}
                  className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                >
                  <span className="font-medium">{service.label}</span>
                  <span className="text-accent font-semibold">
                    À partir de {service.priceFrom}€
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* CTA Réserver */}
        <Button
          fullWidth
          variant="primary"
          onClick={() => navigate(`/providers/${provider.id}/book`)}
        >
          Réserver un lavage
        </Button>

        {/* Avis */}
        <Card>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Avis clients</h3>
              <div className="flex items-center gap-1 text-yellow-400">
                <Star className="w-4 h-4 fill-current" />
                <span className="font-semibold">{provider.rating.toFixed(1)}</span>
              </div>
            </div>

            <div className="space-y-4">
              {provider.reviews.slice(0, 5).map((review) => (
                <div
                  key={review.id}
                  className="pb-4 border-b border-white/5 last:border-0 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{review.author}</span>
                    <div className="flex items-center gap-1 text-yellow-400 text-sm">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{review.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300">{review.comment}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(review.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              ))}
            </div>

            {provider.reviews.length > 5 && (
              <button className="w-full py-2 text-accent text-sm font-medium hover:underline">
                Voir tous les avis ({provider.reviews.length})
              </button>
            )}
          </div>
        </Card>

        {/* Créneaux disponibles */}
        <Card>
          <div className="space-y-2">
            <h3 className="font-semibold">Disponibilités</h3>
            <p className="text-sm text-gray-400">
              {provider.slots.length} créneau{provider.slots.length > 1 ? 'x' : ''} disponible{provider.slots.length > 1 ? 's' : ''}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
