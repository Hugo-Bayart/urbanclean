import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';

interface GuardProps {
  children: React.ReactNode;
  requiredRole?: 'client' | 'provider';
}

/**
 * Composant Guard pour protéger les routes
 * Vérifie l'authentification ET le rôle de l'utilisateur
 * Redirige vers /login si non authentifié
 * Redirige vers la page correspondante si rôle incorrect
 * SAUF si devMode est activé (pour développement)
 */
export const Guard: React.FC<GuardProps> = ({ children, requiredRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, devMode } = useAuthStore();

  useEffect(() => {
    // Si devMode activé, autoriser l'accès
    if (devMode) {
      return;
    }

    // Vérifier d'abord l'authentification
    if (!isAuthenticated) {
      console.warn('Utilisateur non authentifié, redirection vers /login');
      navigate('/login', { replace: true, state: { from: location.pathname } });
      return;
    }

    // Ensuite vérifier le rôle si requis
    if (requiredRole && user.role !== requiredRole) {
      console.warn(`Accès refusé : rôle ${user.role} != ${requiredRole}`);
      // Rediriger vers la page appropriée selon le rôle de l'utilisateur
      if (user.role === 'client') {
        navigate('/client', { replace: true });
      } else if (user.role === 'provider') {
        navigate('/provider', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [isAuthenticated, user.role, requiredRole, devMode, navigate, location.pathname]);

  // Si pas authentifié ou rôle incorrect ET devMode désactivé, ne rien afficher
  if (!devMode) {
    if (!isAuthenticated) {
      return null;
    }
    if (requiredRole && user.role !== requiredRole) {
      return null;
    }
  }

  return <>{children}</>;
};
