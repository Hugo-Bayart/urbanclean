import { NavLink } from 'react-router-dom';
import { User, Settings, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useOrders } from '@/store/orders';
import { useChat } from '@/store/chat';

/**
 * ProviderBottomNav : barre de navigation fixe en bas pour les prestataires
 * Trois boutons : Compte, Messages et Réglages
 */
export const ProviderBottomNav = () => {
  const { getProviderOrders } = useOrders();
  const { getMessages } = useChat();

  // Compter les messages non lus (messages du client dans les conversations)
  const providerId = 'provider-mock';
  const orders = getProviderOrders(providerId);
  
  let unreadCount = 0;
  orders.forEach(order => {
    const messages = getMessages(order.conversationId);
    // Pour simplifier, on considère qu'il y a des non-lus si le dernier message est du client
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.senderRole === 'client') {
      unreadCount++;
    }
  });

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
            to="/provider/chats"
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
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] rounded-full bg-red-500 text-[10px] leading-[14px] text-white text-center px-[2px]">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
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
