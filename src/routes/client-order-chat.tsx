import { useParams, useNavigate } from 'react-router-dom';
import { useOrders } from '@/store/orders';
import { ChevronLeft, Package, Clock, User } from 'lucide-react';
import { Card } from '@/components/Card';
import { Conversation } from '@/components/chat/Conversation';
import { cn } from '@/lib/cn';

/**
 * Page de chat pour le client
 * Affiche les détails de la commande + conversation avec le prestataire
 */
export default function ClientOrderChatPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById } = useOrders();

  const order = getOrderById(orderId!);

  if (!order) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center space-y-4">
        <p className="text-gray-400">Commande introuvable</p>
        <button
          onClick={() => navigate('/client')}
          className="text-accent hover:text-accent/80"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const statusLabels: Record<typeof order.status, string> = {
    'pending-provider-confirmation': 'En attente du prestataire',
    'confirmed': 'Confirmé ✓',
    'in-progress': 'En cours',
    'done': 'Terminé',
    'cancelled': 'Annulé',
  };

  const statusColors: Record<typeof order.status, string> = {
    'pending-provider-confirmation': 'bg-yellow-500/20 text-yellow-500',
    'confirmed': 'bg-green-500/20 text-green-500',
    'in-progress': 'bg-blue-500/20 text-blue-500',
    'done': 'bg-gray-500/20 text-gray-400',
    'cancelled': 'bg-red-500/20 text-red-500',
  };

  const slotDate = new Date(order.slot);
  const objectLabel = 
    order.cleaning.objectType === 'vehicle' 
      ? `${order.cleaning.vehicleMake} ${order.cleaning.vehicleModel}`
    : order.cleaning.objectType === 'other'
      ? order.cleaning.customLabel
      : `${order.cleaning.objectType === 'house' ? 'Maison' : 
           order.cleaning.objectType === 'apartment' ? 'Appartement' : 'Bureau'} (${order.cleaning.surfaceM2}m²)`;

  const dirtinessLabel = {
    light: '🟢 Léger',
    normal: '🟡 Normal',
    heavy: '🟠 Très sale',
    extreme: '🔴 Extrême',
  }[order.cleaning.dirtiness];

  return (
    <div className="pb-32 -mx-4">
      {/* Header sticky */}
      <div className="sticky top-0 z-40 bg-black/90 backdrop-blur-lg border-b border-white/5">
        <div className="h-14 flex items-center px-4">
          <button
            onClick={() => navigate('/client')}
            className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-lg font-semibold text-center pr-8">
            {order.providerName || 'Commande'}
          </h1>
        </div>
      </div>

      {/* Résumé de la commande (collapsable) */}
      <details className="border-b border-white/10 bg-[#0a0a0a]" open>
        <summary className="px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors font-medium">
          📋 Détails de la commande
        </summary>
        <div className="px-4 pb-4 space-y-3">
          {/* Statut */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Statut</span>
            <span className={cn(
              'text-xs font-semibold px-3 py-1 rounded-full',
              statusColors[order.status]
            )}>
              {statusLabels[order.status]}
            </span>
          </div>

          {/* Prestataire */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-400">Prestataire :</span>
            <span className="text-sm font-medium">{order.providerName}</span>
          </div>

          {/* Date & heure */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-400">Rendez-vous :</span>
            <span className="text-sm font-medium">
              {slotDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
              {' à '}
              {slotDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* Service */}
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-400">Service :</span>
            <span className="text-sm font-medium">{order.serviceLabel}</span>
          </div>

          {/* Détails de nettoyage */}
          <Card className="!p-3 bg-[#141414]">
            <div className="space-y-1 text-sm">
              <div className="font-medium text-accent">Objet : {objectLabel}</div>
              <div className="text-gray-400">Salissure : {dirtinessLabel}</div>
              {order.cleaning.notes && (
                <div className="text-gray-400 mt-2 pt-2 border-t border-white/10">
                  <span className="font-medium">Commentaires :</span>
                  <div className="mt-1 whitespace-pre-line">{order.cleaning.notes}</div>
                </div>
              )}
            </div>
          </Card>

          {/* Prix */}
          <div className="bg-[#141414] rounded-xl p-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Prix de base :</span>
              <span className="font-medium">{order.basePrice}€</span>
            </div>
            {order.extraFee! > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Supplément :</span>
                <span className="font-medium text-orange-400">+{order.extraFee}€</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-1 border-t border-white/10">
              <span>Total :</span>
              <span className="text-accent">{order.totalPrice}€</span>
            </div>
          </div>
        </div>
      </details>

      {/* Message info si en attente de confirmation */}
      {order.status === 'pending-provider-confirmation' && (
        <div className="bg-[#0a0a0a] border-b border-white/10 px-4 py-3">
          <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 px-4 py-3 flex items-start gap-3">
            <div className="text-2xl">⏳</div>
            <div className="flex-1">
              <p className="text-sm text-yellow-200 font-medium mb-1">
                En attente de confirmation
              </p>
              <p className="text-xs text-yellow-200/70">
                Le prestataire va vérifier votre demande et confirmer la réservation sous peu.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Message info si confirmé */}
      {order.status === 'confirmed' && (
        <div className="bg-[#0a0a0a] border-b border-white/10 px-4 py-3">
          <div className="rounded-xl bg-green-500/10 border border-green-500/20 px-4 py-3 flex items-start gap-3">
            <div className="text-2xl">✅</div>
            <div className="flex-1">
              <p className="text-sm text-green-200 font-medium mb-1">
                Réservation confirmée
              </p>
              <p className="text-xs text-green-200/70">
                Votre rendez-vous est validé. Le prestataire vous attend !
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Conversation */}
      <div className="px-4 min-h-[500px]">
        <Conversation order={order} role="client" />
      </div>
    </div>
  );
}
