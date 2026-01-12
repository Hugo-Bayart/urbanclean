import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrders } from '@/store/orders';
import { useChat } from '@/store/chat';
import { ChevronLeft, Package, Clock, User, DollarSign } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Conversation } from '@/components/chat/Conversation';
import { cn } from '@/lib/cn';

/**
 * Page de chat pour le prestataire
 * Affiche les détails de la commande + gestion du supplément + conversation avec le client
 */
export default function ProviderOrderChatPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { getOrderById, updateOrder } = useOrders();
  const { addMessage } = useChat();

  const order = getOrderById(orderId!);
  const [extraFee, setExtraFee] = useState(order?.extraFee?.toString() || '0');

  // Sync avec l'order quand il change
  useEffect(() => {
    if (order) {
      setExtraFee(order.extraFee?.toString() || '0');
    }
  }, [order]);

  if (!order) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center space-y-4">
        <p className="text-gray-400">Commande introuvable</p>
        <button
          onClick={() => navigate('/provider')}
          className="text-accent hover:text-accent/80"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const statusLabels: Record<typeof order.status, string> = {
    'pending-provider-confirmation': 'En attente de confirmation',
    'confirmed': 'Confirmé',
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

  const handleExtraFeeChange = () => {
    const fee = parseFloat(extraFee) || 0;
    if (fee < 0) {
      alert('Le supplément ne peut pas être négatif');
      return;
    }

    const newTotal = (order.basePrice || 0) + fee;
    
    updateOrder(order.id, {
      extraFee: fee,
      totalPrice: newTotal,
    });

    // Message système
    if (fee > 0) {
      addMessage({
        conversationId: order.conversationId,
        senderRole: 'system',
        text: `Le prestataire a ajouté un supplément de ${fee}€.\nNouveau total : ${newTotal}€`,
      });
    }

    alert('Supplément mis à jour !');
  };

  const handleConfirmOrder = () => {
    if (!order) return;

    const total = (order.basePrice ?? 0) + (order.extraFee ?? 0);

    updateOrder(order.id, {
      status: 'confirmed',
      totalPrice: total,
    });

    addMessage({
      conversationId: order.conversationId,
      senderRole: 'system',
      text: `✅ Le prestataire a confirmé la commande.\nTotal : ${total.toFixed(2)}€`,
    });
  };

  return (
    <div className="pb-32 -mx-4">
      {/* Header sticky */}
      <div className="sticky top-0 z-40 bg-black/90 backdrop-blur-lg border-b border-white/5">
        <div className="h-14 flex items-center px-4">
          <button
            onClick={() => navigate('/provider')}
            className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-lg font-semibold text-center pr-8">
            Commande {order.clientName || 'Client'}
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

          {/* Client */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-400">Client :</span>
            <span className="text-sm font-medium">{order.clientName}</span>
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
                  <span className="font-medium">Commentaires du client :</span>
                  <div className="mt-1 whitespace-pre-line">{order.cleaning.notes}</div>
                </div>
              )}
            </div>
          </Card>

          {/* Gestion du prix et supplément */}
          <div className="bg-[#141414] rounded-xl p-3 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Prix de base :</span>
              <span className="font-medium">{order.basePrice}€</span>
            </div>

            {/* Input pour supplément */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-gray-400">
                <DollarSign className="w-4 h-4" />
                Ajouter un supplément
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={extraFee}
                  onChange={(e) => setExtraFee(e.target.value)}
                  min="0"
                  step="5"
                  placeholder="0"
                  className="w-24 h-10 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
                <Button
                  variant="primary"
                  onClick={handleExtraFeeChange}
                  className="h-10 flex-1"
                >
                  Appliquer
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Vomi, salissure extrême, etc.
              </p>
            </div>

            <div className="flex justify-between text-base font-bold pt-2 border-t border-white/10">
              <span>Total :</span>
              <span className="text-accent">{order.totalPrice}€</span>
            </div>
          </div>
        </div>
      </details>

      {/* Bloc de confirmation si en attente */}
      {order.status === 'pending-provider-confirmation' && (
        <div className="bg-[#0a0a0a] border-b border-white/10 px-4 py-4">
          <div className="rounded-2xl bg-[#1a1a1a] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm mb-1">Confirmation requise</h3>
                <p className="text-sm text-gray-400">
                  Cette commande est en attente de votre confirmation. Vérifiez les détails et confirmez pour débuter.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              onClick={handleConfirmOrder}
              fullWidth
              className="h-11"
            >
              ✅ Confirmer la commande
            </Button>
          </div>
        </div>
      )}

      {/* Conversation */}
      <div className="px-4 min-h-[500px]">
        <Conversation order={order} role="provider" />
      </div>
    </div>
  );
}
