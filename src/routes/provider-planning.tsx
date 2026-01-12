import { useNavigate } from 'react-router-dom';
import { useOrders } from '@/store/orders';
import { Card } from '@/components/Card';
import { Calendar, Clock, User, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Page ProviderPlanning : planning des lavages (protégée par Guard dans App.tsx)
 * Affiche les commandes du prestataire et permet d'accéder au chat
 */
export default function ProviderPlanningPage() {
  const navigate = useNavigate();
  const { getProviderOrders } = useOrders();
  
  // Récupérer les commandes du prestataire (simulé avec l'ID 'provider-mock')
  // Dans une vraie app, on utiliserait l'ID du prestataire connecté
  const orders = getProviderOrders('provider-mock');
  return (
    <div className="min-h-screen p-4 space-y-6">
      {/* Titre de la page avec bouton retour */}
      <div className="space-y-2">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/provider')}
            className="p-2 rounded-xl hover:bg-[#1a1a1a] transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">Planning des lavages</h1>
            <p className="text-sm text-gray-300">
              Gérez vos rendez-vous et missions
            </p>
          </div>
        </div>
      </div>

      {/* Liste des commandes */}
      {orders.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Aucune commande pour le moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const slotDate = new Date(order.slot);
            const statusLabels: Record<typeof order.status, string> = {
              'pending-provider-confirmation': 'En attente',
              'confirmed': 'Confirmé',
              'in-progress': 'En cours',
              'done': 'Terminé',
              'cancelled': 'Annulé',
            };
            const statusColors: Record<typeof order.status, string> = {
              'pending-provider-confirmation': 'bg-yellow-500/20 text-yellow-400',
              'confirmed': 'bg-green-500/20 text-green-400',
              'in-progress': 'bg-blue-500/20 text-blue-400',
              'done': 'bg-gray-500/20 text-gray-400',
              'cancelled': 'bg-red-500/20 text-red-400',
            };

            return (
              <Card 
                key={order.id} 
                onClick={() => navigate(`/provider/orders/${order.id}`)}
                className="space-y-3 cursor-pointer hover:border-accent/50 transition-colors"
              >
                {/* Header avec statut */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-lg">{order.serviceLabel || 'Service'}</h3>
                    <p className="text-sm text-gray-400 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {order.clientName}
                    </p>
                  </div>
                  <span className={cn(
                    'px-2 py-1 rounded-full text-xs font-medium',
                    statusColors[order.status]
                  )}>
                    {statusLabels[order.status]}
                  </span>
                </div>

                {/* Date et heure */}
                <div className="flex items-center gap-4 text-sm text-gray-300">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {slotDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>
                      {slotDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Détails du nettoyage */}
                <div className="text-sm text-gray-400">
                  {order.cleaning.objectType === 'vehicle' 
                    ? `🚗 ${order.cleaning.vehicleMake} ${order.cleaning.vehicleModel}`
                    : order.cleaning.objectType === 'other'
                      ? `📦 ${order.cleaning.customLabel}`
                      : `🏠 ${order.cleaning.surfaceM2}m²`
                  }
                  {' • '}
                  {order.cleaning.dirtiness === 'light' ? '🟢' :
                   order.cleaning.dirtiness === 'normal' ? '🟡' :
                   order.cleaning.dirtiness === 'heavy' ? '🟠' : '🔴'}
                </div>

                {/* Prix */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-sm text-gray-400">Total</span>
                  <span className="font-semibold text-accent">{order.totalPrice}€</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
