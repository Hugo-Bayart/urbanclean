import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/Button';
import { Mail, Lock, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Page de connexion / création de compte
 * Permet de basculer entre login et signup
 * Sélection du rôle (Client ou Pro) lors de l'inscription
 */
function LoginPage() {
  const navigate = useNavigate();
  const { login, signup } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<'client' | 'provider'>('client');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        // Connexion
        const result = await login(formData.email, formData.password);
        if (result.success) {
          // Récupérer le rôle de l'utilisateur après connexion
          const userRole = useAuthStore.getState().user.role;
          // Rediriger selon le rôle
          if (userRole === 'client') {
            navigate('/client', { replace: true });
          } else if (userRole === 'provider') {
            navigate('/provider', { replace: true });
          }
        } else {
          setError(result.error || 'Erreur de connexion');
        }
      } else {
        // Inscription
        if (!formData.name.trim()) {
          setError('Veuillez entrer votre nom');
          setLoading(false);
          return;
        }

        const result = await signup(formData.email, formData.password, formData.name, selectedRole);
        if (result.success) {
          // Rediriger selon le rôle choisi
          if (selectedRole === 'client') {
            navigate('/client', { replace: true });
          } else {
            navigate('/provider', { replace: true });
          }
        } else {
          setError(result.error || 'Erreur lors de la création du compte');
        }
      }
    } catch (err) {
      setError('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  return (
    <div className="min-h-dvh bg-black text-white flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo / Titre */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
            <Sparkles className="w-8 h-8 text-accent" />
          </div>
          <h1 className="text-3xl font-bold">Urbanclean</h1>
          <p className="text-gray-400 mt-2">
            {mode === 'login' ? 'Connectez-vous à votre compte' : 'Créez votre compte'}
          </p>
        </div>

        {/* Toggle Login/Signup */}
        <div className="flex gap-2 p-1 bg-[#1a1a1a] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={cn(
              'flex-1 py-3 rounded-lg font-medium transition-all',
              mode === 'login'
                ? 'bg-accent text-white'
                : 'text-gray-400 hover:text-white'
            )}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={cn(
              'flex-1 py-3 rounded-lg font-medium transition-all',
              mode === 'signup'
                ? 'bg-accent text-white'
                : 'text-gray-400 hover:text-white'
            )}
          >
            Inscription
          </button>
        </div>

        {/* Sélecteur de rôle (uniquement en mode signup) */}
        {mode === 'signup' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-300">Type de compte</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole('client')}
                className={cn(
                  'p-4 rounded-xl border-2 transition-all',
                  selectedRole === 'client'
                    ? 'border-accent bg-accent/10'
                    : 'border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#3a3a3a]'
                )}
              >
                <User className={cn('w-6 h-6 mx-auto mb-2', selectedRole === 'client' ? 'text-accent' : 'text-gray-400')} />
                <div className="text-sm font-medium">Client</div>
                <div className="text-xs text-gray-500 mt-1">Je cherche un service</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole('provider')}
                className={cn(
                  'p-4 rounded-xl border-2 transition-all',
                  selectedRole === 'provider'
                    ? 'border-accent bg-accent/10'
                    : 'border-[#2a2a2a] bg-[#1a1a1a] hover:border-[#3a3a3a]'
                )}
              >
                <Sparkles className={cn('w-6 h-6 mx-auto mb-2', selectedRole === 'provider' ? 'text-accent' : 'text-gray-400')} />
                <div className="text-sm font-medium">Prestataire</div>
                <div className="text-xs text-gray-500 mt-1">Je propose un service</div>
              </button>
            </div>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nom (uniquement en signup) */}
          {mode === 'signup' && (
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-gray-300">
                Nom complet
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange('name')}
                  placeholder="Jean Dupont"
                  className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] focus:border-accent focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-300">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                placeholder="exemple@email.com"
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] focus:border-accent focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-300">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                id="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange('password')}
                placeholder="••••••••"
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] focus:border-accent focus:outline-none transition-colors"
                required
                minLength={6}
              />
            </div>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Bouton submit */}
          <Button
            type="submit"
            variant="primary"
            className="w-full h-12 text-base font-semibold"
            disabled={loading}
          >
            {loading
              ? 'Chargement...'
              : mode === 'login'
              ? 'Se connecter'
              : 'Créer mon compte'}
          </Button>
        </form>

        {/* Mode dev */}
        <div className="pt-4 border-t border-[#2a2a2a]">
          <p className="text-xs text-gray-500 text-center mb-3">Mode développement</p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                useAuthStore.getState().loginAsClient();
                navigate('/client', { replace: true });
              }}
              className="flex-1 text-sm"
            >
              Client test
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                useAuthStore.getState().loginAsProvider();
                navigate('/provider', { replace: true });
              }}
              className="flex-1 text-sm"
            >
              Pro test
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
