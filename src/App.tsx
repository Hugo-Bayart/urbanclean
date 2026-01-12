import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Guard } from './components/Guard';
import { ClientLayout } from './layouts/ClientLayout';
import { ProviderLayout } from './layouts/ProviderLayout';
import ClientPage from './routes/client';
import ClientSearchPage from './routes/client-search';
import ClientChatsPage from './routes/client-chats';
import ClientOrderChatPage from './routes/client-order-chat';
import ProviderPage from './routes/provider';
import ProviderPlanningPage from './routes/provider-planning';
import ProviderBusinessPage from './routes/provider-business';
import ProviderChatsPage from './routes/provider-chats';
import ProviderOrderChatPage from './routes/provider-order-chat';
import ProviderPublicPage from './routes/provider-public';
import BookingPage from './routes/booking';
import LoginPage from './routes/login';
import AccountPage from './routes/account';
import SettingsPage from './routes/settings';
import { useAuthStore } from './store/auth';
import { useProviders } from './store/providers';
import { mockProviders } from './mock/providers';
import { Code } from 'lucide-react';

/**
 * DevModeDetector : détecte ?dev=1 dans l'URL et active le mode dev
 */
function DevModeDetector() {
  const location = useLocation();
  const toggleDevMode = useAuthStore((state) => state.toggleDevMode);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('dev') === '1') {
      toggleDevMode(true);
      console.log('🚧 Mode développeur activé');
    }
  }, [location.search, toggleDevMode]);

  return null;
}

/**
 * DevButton : bouton discret pour activer le mode dev en local
 */
function DevButton() {
  const devMode = useAuthStore((state) => state.devMode);
  const toggleDevMode = useAuthStore((state) => state.toggleDevMode);

  // Afficher uniquement en développement
  if (import.meta.env.MODE !== 'development') {
    return null;
  }

  return (
    <button
      onClick={() => toggleDevMode()}
      className={`fixed bottom-28 right-4 z-50 p-3 rounded-full shadow-lg transition-all ${
        devMode 
          ? 'bg-yellow-500 text-black' 
          : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
      }`}
      title={devMode ? 'Désactiver mode dev' : 'Activer mode dev'}
    >
      <Code className="w-5 h-5" />
    </button>
  );
}

/**
 * ConditionalBottomNav : affiche la bonne navigation selon le contexte
 */
function ConditionalBottomNav() {
  const location = useLocation();
  
  // Ne pas afficher de BottomNav sur les pages publiques et auth
  if (location.pathname === '/login' ||
      location.pathname.startsWith('/providers/') || 
      location.pathname.includes('/book') ||
      location.pathname === '/account' ||
      location.pathname === '/settings') {
    return null;
  }
  
  // Afficher ProviderBottomNav pour les routes /provider/*
  // La ProviderBottomNav est déjà incluse dans ProviderLayout
  if (location.pathname.startsWith('/provider')) {
    return null;
  }
  
  // Afficher BottomNav (client) par défaut
  return <BottomNav />;
}

/**
 * App principale : layout mobile-first avec TopTabs, BottomNav et routing
 */
function App() {
  const setProviders = useProviders((state) => state.setProviders);

  // Charger les données mock au démarrage
  useEffect(() => {
    setProviders(mockProviders);
    console.log('✅ Mock providers chargés:', mockProviders.length);
  }, [setProviders]);

  return (
    <BrowserRouter>
      <DevModeDetector />
      
      {/* Container mobile centré avec flex-col */}
      <div className="mx-auto max-w-sm min-h-dvh bg-black text-white flex flex-col">
        {/* Content scrollable */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <Routes>
            {/* Route de connexion (publique) */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Routes Client avec ClientLayout (protégées) */}
            <Route path="/client" element={<Guard requiredRole="client"><ClientLayout /></Guard>}>
              <Route index element={<ClientPage />} />
              <Route path="search" element={<ClientSearchPage />} />
              <Route path="chats" element={<ClientChatsPage />} />
              <Route path="orders/:orderId/chat" element={<ClientOrderChatPage />} />
            </Route>
            
            {/* Routes Prestataire avec ProviderLayout (protégées) */}
            <Route path="/provider" element={<Guard requiredRole="provider"><ProviderLayout /></Guard>}>
              <Route index element={<ProviderPage />} />
              <Route path="business" element={<ProviderBusinessPage />} />
              <Route path="planning" element={<ProviderPlanningPage />} />
              <Route path="chats" element={<ProviderChatsPage />} />
              <Route path="orders/:orderId" element={<ProviderOrderChatPage />} />
            </Route>
            
            {/* Routes publiques pour fiches prestataires et réservations */}
            <Route path="/providers/:id" element={<ProviderPublicPage />} />
            <Route path="/providers/:id/book" element={<BookingPage />} />
            
            {/* Routes communes (sans layout spécifique) */}
            <Route path="/account" element={<AccountPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            
            {/* Redirections */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>

        {/* Navigation fixe en bas avec safe-area - conditionnelle */}
        <ConditionalBottomNav />

        {/* Bouton Dev (uniquement en développement) */}
        <DevButton />
      </div>
    </BrowserRouter>
  );
}

export default App;
