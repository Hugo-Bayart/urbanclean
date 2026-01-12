import { useNavigate } from 'react-router-dom';
import { useOrders } from '@/store/orders';
import { useChat } from '@/store/chat';
import { Clock, MessageCircle, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Page ProviderChatsPage : liste de toutes les conversations du prestataire
 * Route : /provider/chats
 * 
 * Affiche toutes les commandes du prestataire avec leur conversationId
 * Triées par updatedAt desc (plus récentes en premier)
 */
function ProviderChatsPage() {
  const navigate = useNavigate();
  const { getProviderOrders } = useOrders();
  const { getMessages } = useChat();

  // TODO: Récupérer le vrai providerId depuis le store auth ou profile
  const providerId = 'provider-mock';
  const providerOrders = getProviderOrders(providerId);
  
  // Trier par date de mise à jour décroissante
  const sortedOrders = [...providerOrders].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  // Fonction pour obtenir le badge de statut
  const getStatusBadge = (status: string) => {
    const badges = {
      'pending-provider-confirmation': { label: 'À confirmer', color: 'bg-yellow-500/20 text-yellow-400' },
      'confirmed': { label: 'Confirmé', color: 'bg-green-500/20 text-green-400' },
      'in-progress': { label: 'En cours', color: 'bg-blue-500/20 text-blue-400' },
      'completed': { label: 'Terminé', color: 'bg-gray-500/20 text-gray-400' },
      'cancelled': { label: 'Annulé', color: 'bg-red-500/20 text-red-400' },
    };
    
    const badge = badges[status as keyof typeof badges] || { label: status, color: 'bg-gray-500/20 text-gray-400' };
    return (
      <span className={cn('text-xs px-2 py-1 rounded-full', badge.color)}>
        {badge.label}
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="py-4 px-4">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={() => navigate('/provider')}
            className="p-2 rounded-xl hover:bg-[#1a1a1a] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold">Messages</h1>
        </div>
        <p className="text-sm text-gray-400">
          {sortedOrders.length} conversation{sortedOrders.length > 1 ? 's' : ''}
        </p>
      </header>

      {/* Liste des conversations */}
      <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-24">
        {sortedOrders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageCircle className="w-12 h-12 text-gray-600 mb-3" />
            <p className="text-sm text-gray-400">Aucune conversation pour le moment.</p>
            <p className="text-xs text-gray-500 mt-1">
              Vos échanges avec les clients apparaîtront ici.
            </p>
          </div>
        )}

        {sortedOrders.map((order) => {
          const messages = getMessages(order.conversationId);
          const lastMessage = messages[messages.length - 1];
          const isLastFromClient = lastMessage?.senderRole === 'client';

          return (
            <button
              key={order.id}
              onClick={() => navigate(`/provider/orders/${order.id}`)}
              className="w-full text-left rounded-2xl bg-[#1a1a1a] p-4 hover:bg-[#222222] transition-colors active:scale-[0.98]"
            >
              {/* En-tête : nom du client + statut */}
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-medium text-white">
                    {order.clientName || 'Client'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {order.serviceLabel || 'Service'}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>

              {/* Horaire du rdv */}
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {new Date(order.slot).toLocaleDateString('fr-FR', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {/* Dernier message */}
              <div className="flex items-start gap-2">
                <MessageCircle className={cn(
                  'w-4 h-4 mt-0.5 flex-shrink-0',
                  isLastFromClient ? 'text-accent' : 'text-gray-500'
                )} />
                <p className={cn(
                  'text-sm line-clamp-2 flex-1',
                  isLastFromClient ? 'text-gray-200 font-medium' : 'text-gray-400'
                )}>
                  {lastMessage 
                    ? lastMessage.text 
                    : 'Pas encore de messages'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ProviderChatsPage;
