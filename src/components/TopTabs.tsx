import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';

/**
 * Composant TopTabs : onglets type navigateur compacts
 * Style pill avec rounded-full, hauteur compacte
 */
export const TopTabs = () => {
  const location = useLocation();
  const isProviderRoute = location.pathname.startsWith('/provider');
  const isClientRoute = location.pathname.startsWith('/client');

  return (
    <div className="sticky top-0 z-50 bg-black p-2">
      <div className="bg-[#1a1a1a] rounded-full p-1 flex gap-1">
          {/* Onglet Client */}
          <NavLink
            to="/client"
            className={cn(
              'flex-1 h-9 px-4 rounded-full font-medium transition-all duration-200',
              'flex items-center justify-center text-sm',
              'focus-ring',
              {
                'bg-[#0A84FF] text-white shadow-lg': isClientRoute,
                'text-gray-300 hover:text-white': !isClientRoute,
              }
            )}
          >
            Client
          </NavLink>

          {/* Onglet Prestataire */}
          <NavLink
            to="/provider"
            className={cn(
              'flex-1 h-9 px-4 rounded-full font-medium transition-all duration-200',
              'flex items-center justify-center text-sm',
              'focus-ring',
              {
                'bg-[#0A84FF] text-white shadow-lg': isProviderRoute,
                'text-gray-300 hover:text-white': !isProviderRoute,
              }
            )}
          >
            Prestataire
          </NavLink>
        </div>
    </div>
  );
};
