import { useNavigate } from 'react-router-dom';
import { useOrders } from '@/store/orders';
import { useAuthStore } from '@/store/auth';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Search, Clock } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Page Client : home avec recherche et commandes en cours
 */
export default function ClientPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { getClientOrders } = useOrders();
  
  // Récupérer les commandes du client (confirmées ou en cours)
  const allOrders = getClientOrders(user.name || 'Invité');
  const activeOrders = allOrders.filter(
    (o) => o.status === 'pending-provider-confirmation' || 
           o.status === 'confirmed' || 
           o.status === 'in-progress'
  );

  return (
    <div className="space-y-6">
      {/* CTA Recherche */}
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-accent/10 rounded-xl">
            <Search className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Rechercher un service</h2>
            <p className="text-sm text-gray-300">
              Nettoyage, entretien, repassage...
            </p>
          </div>
        </div>
        <Button 
          fullWidth 
          variant="primary"
          onClick={() => navigate('/client/search')}
        >
          Commencer la recherche
        </Button>
      </Card>

      {/* Commandes en cours */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Mes commandes</h3>
        {activeOrders.length === 0 ? (
          <Card className="text-center py-8 text-gray-400">
            <p>Aucune commande en cours</p>
            <p className="text-sm mt-2">Lancez une recherche pour trouver un prestataire !</p>
          </Card>
        ) : (
          <div className="grid gap-3">
            {activeOrders.map((order) => {
              const slotDate = new Date(order.slot);
              const statusLabels = {
                'pending-provider-confirmation': 'En attente',
                'confirmed': 'Confirmé',
                'in-progress': 'En cours',
              };
              const statusColors = {
                'pending-provider-confirmation': 'bg-yellow-500/20 text-yellow-400',
                'confirmed': 'bg-green-500/20 text-green-400',
                'in-progress': 'bg-blue-500/20 text-blue-400',
              };

              return (
                <Card
                  key={order.id}
                  onClick={() => navigate(`/client/orders/${order.id}/chat`)}
                  className="space-y-2 cursor-pointer hover:border-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <h4 className="font-semibold">{order.serviceLabel || 'Service'}</h4>
                      <p className="text-sm text-gray-400">
                        {order.providerName}
                      </p>
                    </div>
                    <span className={cn(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      statusColors[order.status as keyof typeof statusColors]
                    )}>
                      {statusLabels[order.status as keyof typeof statusLabels]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-300">
                    <Clock className="w-4 h-4" />
                    <span>
                      {slotDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      {' à '}
                      {slotDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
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
    </div>
  );
}
