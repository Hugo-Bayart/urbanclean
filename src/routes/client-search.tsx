import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { SearchFilters } from '@/components/search/SearchFilters';
import { ProviderList } from '@/components/search/ProviderList';

/**
 * Page ClientSearch : recherche de prestataires
 * Filtres + liste triée
 */
export default function ClientSearchPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Bouton retour */}
      <button
        onClick={() => navigate('/client')}
        className="flex items-center gap-2 text-accent hover:text-accent/80 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span className="font-medium">Retour</span>
      </button>

      {/* Header */}
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">Rechercher un prestataire</h1>
        <p className="text-sm text-gray-300">
          Trouvez le professionnel parfait près de chez vous
        </p>
      </div>

      {/* Filtres */}
      <SearchFilters />

      {/* Liste des prestataires */}
      <ProviderList />
    </div>
  );
}
