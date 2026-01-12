import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Card } from '@/components/Card';
import { 
  Bell, 
  Moon, 
  Globe, 
  Shield, 
  HelpCircle,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';

/**
 * Page Settings : paramètres de l'application
 */
export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const handleBack = () => {
    // Rediriger vers la page appropriée selon le rôle
    if (user.role === 'provider') {
      navigate('/provider');
    } else {
      navigate('/client');
    }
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
          <h1 className="text-2xl font-bold">Réglages</h1>
          <p className="text-sm text-gray-300">
            Personnalisez votre expérience
          </p>
        </div>
      </div>

      {/* Paramètres généraux */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Général</h2>
        <div className="space-y-2">
          <Card className="flex items-center justify-between cursor-pointer hover:bg-card-hover">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Notifications</p>
                <p className="text-xs text-gray-400">Gérer les alertes</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Card>

          <Card className="flex items-center justify-between cursor-pointer hover:bg-card-hover">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Mode sombre</p>
                <p className="text-xs text-gray-400">Activé par défaut</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Card>

          <Card className="flex items-center justify-between cursor-pointer hover:bg-card-hover">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Langue</p>
                <p className="text-xs text-gray-400">Français</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Card>
        </div>
      </div>

      {/* Sécurité & confidentialité */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Sécurité & confidentialité</h2>
        <div className="space-y-2">
          <Card className="flex items-center justify-between cursor-pointer hover:bg-card-hover">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Confidentialité</p>
                <p className="text-xs text-gray-400">Données personnelles</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Card>
        </div>
      </div>

      {/* Support */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Support</h2>
        <div className="space-y-2">
          <Card className="flex items-center justify-between cursor-pointer hover:bg-card-hover">
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium">Centre d'aide</p>
                <p className="text-xs text-gray-400">FAQ et support</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Card>
        </div>
      </div>

      {/* Version */}
      <div className="text-center text-sm text-gray-500 pt-4">
        Version 0.1.0
      </div>
    </div>
  );
}
