import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/Card';
import { useOrders } from '@/store/orders';
import { 
  Briefcase, 
  Calendar, 
  ChevronRight, 
  Building2, 
  Clock, 
  Euro,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Page Prestataire : accessible uniquement avec le rôle 'provider'
 * Protégée par Guard dans App.tsx
 */
export default function ProviderPage() {
  const navigate = useNavigate();
  const { getProviderOrders } = useOrders();

  // TODO: Récupérer le vrai providerId depuis le store auth
  const providerId = 'provider-mock';
  const orders = getProviderOrders(providerId);

  // Statistiques
  const pendingOrders = orders.filter(o => o.status === 'pending-provider-confirmation').length;
  const todayOrders = orders.filter(o => {
    const orderDate = new Date(o.slot);
    const today = new Date();
    return orderDate.toDateString() === today.toDateString();
  }).length;
  
  // Revenus du jour
  const todayRevenue = orders
    .filter(o => {
      const orderDate = new Date(o.slot);
      const today = new Date();
      return orderDate.toDateString() === today.toDateString() && o.status === 'done';
    })
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  
  // Tâches complétées aujourd'hui
  const todayCompletedOrders = orders.filter(o => {
    const orderDate = new Date(o.slot);
    const today = new Date();
    return orderDate.toDateString() === today.toDateString() && o.status === 'done';
  }).length;

  return (
    <div className="space-y-6">
      {/* Header + Statistiques */}
      <Card className="space-y-4 bg-accent/5 border border-accent/20">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-accent/10 rounded-xl">
            <Briefcase className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Tableau de bord Pro</h2>
            <p className="text-sm text-gray-300">
              Gérez vos missions et votre planning
            </p>
          </div>
        </div>

        {/* Statistiques en grille */}
        <div className="grid grid-cols-2 gap-3">
          {/* Commandes en attente - Cliquable */}
          <button
            onClick={() => navigate('/provider/planning')}
            className={cn(
              "p-4 rounded-xl space-y-2 text-left transition-all active:scale-[0.98]",
              pendingOrders > 0 
                ? "bg-yellow-500/10 border border-yellow-500/20 hover:bg-yellow-500/15 cursor-pointer" 
                : "bg-[#1a1a1a] cursor-default"
            )}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className={cn(
                "w-5 h-5",
                pendingOrders > 0 ? "text-yellow-400" : "text-gray-500"
              )} />
              <span className="text-xs text-gray-400">En attente</span>
            </div>
            <p className="text-2xl font-bold">{pendingOrders}</p>
            <p className="text-xs text-gray-500">
              {pendingOrders > 1 ? 'commandes' : 'commande'}
            </p>
          </button>

          {/* Aujourd'hui */}
          <div className="p-4 rounded-xl bg-[#1a1a1a] space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              <span className="text-xs text-gray-400">Aujourd'hui</span>
            </div>
            <p className="text-2xl font-bold">{todayOrders}</p>
            <p className="text-xs text-gray-500">
              {todayOrders > 1 ? 'rendez-vous' : 'rendez-vous'}
            </p>
          </div>

          {/* Revenus du jour */}
          <div className="p-4 rounded-xl bg-[#1a1a1a] space-y-2">
            <div className="flex items-center gap-2">
              <Euro className="w-5 h-5 text-green-400" />
              <span className="text-xs text-gray-400">Revenus</span>
            </div>
            <p className="text-2xl font-bold">{todayRevenue}€</p>
            <p className="text-xs text-gray-500">Aujourd'hui</p>
          </div>

          {/* Complétées aujourd'hui */}
          <div className="p-4 rounded-xl bg-[#1a1a1a] space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-accent" />
              <span className="text-xs text-gray-400">Complétées</span>
            </div>
            <p className="text-2xl font-bold">{todayCompletedOrders}</p>
            <p className="text-xs text-gray-500">Aujourd'hui</p>
          </div>
        </div>
      </Card>

      {/* Actions rapides */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-400 px-1">Actions rapides</h3>
        
        {/* Carte Mon entreprise - Cliquable */}
        <div
          onClick={() => navigate('/provider/business')}
          className="rounded-2xl bg-[#262626] p-6 shadow-lg cursor-pointer hover:bg-[#2d2d2d] transition-all active:scale-[0.98] space-y-3"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/provider/business');
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-xl">
                <Building2 className="w-7 h-7 text-accent" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Mon entreprise</h3>
                <p className="text-sm text-gray-400">
                  Configurez vos services et disponibilités
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </div>
        </div>

        {/* Carte Planning lavage - Cliquable */}
        <div
          onClick={() => navigate('/provider/planning')}
          className="rounded-2xl bg-[#262626] p-6 shadow-lg cursor-pointer hover:bg-[#2d2d2d] transition-all active:scale-[0.98] space-y-3"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate('/provider/planning');
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-xl">
                <Calendar className="w-7 h-7 text-accent" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Planning lavage</h3>
                <p className="text-sm text-gray-400">
                  Consultez vos lavages planifiés
                </p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
