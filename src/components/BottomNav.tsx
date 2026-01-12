import { NavLink } from 'react-router-dom';
import { User, Settings, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * BottomNav : barre de navigation fixe en bas
 * Trois boutons : Compte, Messages et Réglages
 */
export const BottomNav = () => {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 safe-bottom">
      <div className="mx-auto max-w-sm">
        <div className="m-3 rounded-2xl bg-[#1a1a1a] shadow-lg p-2 flex justify-around">
          {/* Bouton Compte */}
          <NavLink
            to="/account"
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center justify-center gap-1 py-2 px-4',
                'rounded-xl transition-all duration-200 min-h-[44px]',
                'focus-ring',
                {
                  'text-white bg-white/5': isActive,
                  'text-gray-400 hover:text-white': !isActive,
                }
              )
            }
          >
            {({ isActive }) => (
              <>
                <User className={cn('w-5 h-5', { 'drop-shadow-lg': isActive })} />
                <span className="text-xs font-medium">Compte</span>
              </>
            )}
          </NavLink>

          {/* Bouton Messages */}
          <NavLink
            to="/client/chats"
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center justify-center gap-1 py-2 px-4',
                'rounded-xl transition-all duration-200 min-h-[44px]',
                'focus-ring',
                {
                  'text-white bg-white/5': isActive,
                  'text-gray-400 hover:text-white': !isActive,
                }
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <MessageCircle className={cn('w-5 h-5', { 'drop-shadow-lg': isActive })} />
                </div>
                <span className="text-xs font-medium">Messages</span>
              </>
            )}
          </NavLink>

          {/* Bouton Réglages */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center justify-center gap-1 py-2 px-4',
                'rounded-xl transition-all duration-200 min-h-[44px]',
                'focus-ring',
                {
                  'text-white bg-white/5': isActive,
                  'text-gray-400 hover:text-white': !isActive,
                }
              )
            }
          >
            {({ isActive }) => (
              <>
                <Settings className={cn('w-5 h-5', { 'drop-shadow-lg': isActive })} />
                <span className="text-xs font-medium">Réglages</span>
              </>
            )}
          </NavLink>
        </div>
      </div>
    </div>
  );
};
