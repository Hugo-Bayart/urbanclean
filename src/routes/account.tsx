import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/Card';
import { User, Mail, Shield, LogOut, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/Button';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/cn';

/**
 * Page Account : gestion du compte utilisateur
 * Affiche les informations de l'utilisateur connecté
 * Permet de se déconnecter
 */
export default function AccountPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleBack = () => {
    // Rediriger vers la page appropriée selon le rôle
    if (user.role === 'provider') {
      navigate('/provider');
    } else {
      navigate('/client');
    }
  };

  // Badge de rôle
  const getRoleBadge = () => {
    if (user.role === 'client') {
      return (
        <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-medium">
          Client
        </span>
      );
    }
    if (user.role === 'provider') {
      return (
        <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-medium">
          Prestataire
        </span>
      );
    }
    return null;
  };

  return (
    <div className="px-4 pb-28 pt-4 space-y-6">
      {/* Header avec bouton retour */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 rounded-xl hover:bg-[#1a1a1a] transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 text-center pr-10">
          <h1 className="text-2xl font-bold">Mon Compte</h1>
          <p className="text-sm text-gray-300">
            Gérez vos informations personnelles
          </p>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex justify-center">
        <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center">
          <User className="w-12 h-12 text-accent" />
        </div>
      </div>

      {/* Nom et rôle */}
      <div className="text-center space-y-2">
        <h2 className="text-xl font-semibold">{user.name || 'Utilisateur'}</h2>
        <div className="flex justify-center">
          {getRoleBadge()}
        </div>
      </div>

      {/* Informations */}
      <div className="space-y-3">
        <Card className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Email</p>
              <p className="font-medium">{user.email || 'Non renseigné'}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Type de compte</p>
              <p className="font-medium capitalize">{user.role === 'provider' ? 'Prestataire' : 'Client'}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">ID utilisateur</p>
              <p className="font-medium text-xs text-gray-500">{user.id || '-'}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <Button
          fullWidth
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            'flex items-center justify-center gap-2',
            'text-red-400 hover:text-red-300 hover:bg-red-500/10'
          )}
        >
          <LogOut className="w-5 h-5" />
          Se déconnecter
        </Button>
      </div>
    </div>
  );
}
