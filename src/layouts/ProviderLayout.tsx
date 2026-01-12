import { Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Briefcase } from 'lucide-react';
import { ProviderBottomNav } from '@/components/ProviderBottomNav';

/**
 * ProviderLayout : layout pour toutes les pages prestataire
 * Header propre au prestataire + badge DEV VIEW si en mode dev + BottomNav
 */
export const ProviderLayout = () => {
  const devMode = useAuthStore((state) => state.devMode);

  return (
    <>
      {/* Badge DEV VIEW si mode développeur activé */}
      {devMode && (
        <div className="bg-yellow-500/90 text-black text-center py-1 text-xs font-bold">
          🚧 DEV VIEW - Mode développeur activé
        </div>
      )}

      {/* Header Prestataire */}
      <div className="bg-black">
        <div className="max-w-sm mx-auto h-14 flex items-center justify-center gap-3 px-4">
          <Briefcase className="w-6 h-6 text-accent" />
          <span className="text-lg font-semibold">Espace Prestataire</span>
        </div>
      </div>

      <div className="px-4 pb-28">
        <Outlet />
      </div>

      {/* Navigation fixe en bas */}
      <ProviderBottomNav />
    </>
  );
};
