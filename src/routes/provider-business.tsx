import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProviderProfile } from '@/store/providerProfile';
import { ChevronLeft, MapPin, Home as HomeIcon, Save, RotateCcw, Upload, Building2 } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { cn } from '@/lib/cn';
import { CompanyServicesForm } from '@/components/provider/CompanyServicesForm';
import { CompanyAvailabilityForm } from '@/components/provider/CompanyAvailabilityForm';

/**
 * Page ProviderBusiness : configuration de l'entreprise du prestataire
 * Version refactorisée avec horaires hebdomadaires et services simples
 */

type Tab = 'info' | 'services' | 'availability';

export default function ProviderBusinessPage() {
  const navigate = useNavigate();
  const {
    profile,
    setCompanyName,
    setDescription,
    setLogoUrl,
    setAddress,
    setCoordinates,
    setAtClientHome,
    setCoverageKm,
    loadFromStorage,
    saveToStorage,
  } = useProviderProfile();

  const [activeTab, setActiveTab] = useState<Tab>('info');
  
  // États locaux pour les formulaires (info de base)
  const [editingName, setEditingName] = useState(profile.companyName);
  const [editingDescription, setEditingDescription] = useState(profile.description || '');
  const [editingLogoUrl, setEditingLogoUrl] = useState(profile.logoUrl || '');
  const [editingAddress, setEditingAddress] = useState(profile.address || '');
  const [editingCoverage, setEditingCoverage] = useState(profile.coverageKm?.toString() || '');

  // Charger depuis storage au mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Sync local state with profile
  useEffect(() => {
    setEditingName(profile.companyName);
    setEditingDescription(profile.description || '');
    setEditingLogoUrl(profile.logoUrl || '');
    setEditingAddress(profile.address || '');
    setEditingCoverage(profile.coverageKm?.toString() || '');
  }, [profile]);

  const handleSaveBasicInfo = () => {
    setCompanyName(editingName);
    setDescription(editingDescription);
    setLogoUrl(editingLogoUrl);
    setAddress(editingAddress);
    
    const coverage = editingCoverage ? parseFloat(editingCoverage) : undefined;
    if (coverage !== undefined && !isNaN(coverage) && coverage > 0) {
      setCoverageKm(coverage);
    }
    
    // Géocodage simulé (en production, utiliser une API)
    if (editingAddress.toLowerCase().includes('paris')) {
      setCoordinates(48.8566, 2.3522);
    }
  };

  const handleSaveAll = () => {
    handleSaveBasicInfo();
    saveToStorage();
    alert('✅ Configuration sauvegardée');
  };

  const handleCancel = () => {
    if (confirm('Annuler les modifications et recharger la configuration sauvegardée ?')) {
      loadFromStorage();
    }
  };

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-black/70 backdrop-blur-lg border-b border-white/5 -mx-4">
        <div className="h-14 flex items-center px-4">
          <button
            onClick={() => navigate('/provider')}
            className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-lg font-semibold text-center pr-8">
            Mon entreprise
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-[56px] z-30 bg-black/90 backdrop-blur-lg border-b border-white/5 -mx-4">
        <div className="flex">
          {[
            { id: 'info' as Tab, label: 'Infos' },
            { id: 'services' as Tab, label: 'Services' },
            { id: 'availability' as Tab, label: 'Disponibilités' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 h-12 text-sm font-medium transition-colors relative',
                activeTab === tab.id ? 'text-accent' : 'text-gray-400 hover:text-white'
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        {/* Tab: Informations générales */}
        {activeTab === 'info' && (
          <div className="space-y-6 mt-4">
            <Card>
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Informations générales</h3>
                
                <div className="space-y-2">
                  <label className="block text-sm text-gray-400">Nom de l'entreprise</label>
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    placeholder="Ex: CleanPro Services"
                    className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm text-gray-400">Description de l'entreprise</label>
                  <textarea
                    value={editingDescription}
                    onChange={(e) => setEditingDescription(e.target.value)}
                    placeholder="Présentez votre entreprise et vos services..."
                    rows={4}
                    className="w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 py-2 focus:border-accent focus:outline-none transition-colors resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm text-gray-400">Logo de l'entreprise</label>
                  <div className="flex items-start gap-4">
                    {editingLogoUrl && (
                      <div className="w-20 h-20 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img 
                          src={editingLogoUrl} 
                          alt="Logo" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement!.innerHTML = '<div class="w-5 h-5 text-gray-500"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg></div>';
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 space-y-2">
                      <div className="relative">
                        <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                          type="text"
                          value={editingLogoUrl}
                          onChange={(e) => setEditingLogoUrl(e.target.value)}
                          placeholder="URL de votre logo (ex: https://...)"
                          className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] focus:border-accent focus:outline-none transition-colors"
                        />
                      </div>
                      <p className="text-xs text-gray-500">Entrez l'URL d'une image hébergée en ligne</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm text-gray-400">Adresse</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={editingAddress}
                      onChange={(e) => setEditingAddress(e.target.value)}
                      placeholder="Ex: 123 Rue de la Paix, Paris"
                      className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] focus:border-accent focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm text-gray-400">Rayon de couverture (km)</label>
                  <input
                    type="number"
                    value={editingCoverage}
                    onChange={(e) => setEditingCoverage(e.target.value)}
                    placeholder="Ex: 10"
                    min="0"
                    step="0.5"
                    className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#141414]">
                  <div className="flex items-center gap-2">
                    <HomeIcon className="w-5 h-5 text-accent" />
                    <span className="font-medium">Intervention à domicile</span>
                  </div>
                  <button
                    onClick={() => setAtClientHome(!profile.atClientHome)}
                    className={cn(
                      'w-12 h-7 rounded-full transition-colors relative',
                      profile.atClientHome ? 'bg-accent' : 'bg-white/20'
                    )}
                  >
                    <div
                      className={cn(
                        'absolute top-1 w-5 h-5 rounded-full bg-white transition-transform',
                        profile.atClientHome ? 'translate-x-6' : 'translate-x-1'
                      )}
                    />
                  </button>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">📊 Résumé</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Services :</span>
                    <span className="font-medium">{profile.services.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Jours ouverts :</span>
                    <span className="font-medium">
                      {Object.values(profile.businessHours).filter((d) => !d.closed).length} / 7
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">À domicile :</span>
                    <span className="font-medium">{profile.atClientHome ? 'Oui ✓' : 'Non'}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Tab: Services */}
        {activeTab === 'services' && <CompanyServicesForm />}

        {/* Tab: Disponibilités */}
        {activeTab === 'availability' && <CompanyAvailabilityForm />}
      </div>

      {/* Footer sticky avec boutons Save/Cancel */}
      <div className="sticky bottom-0 bg-black/90 backdrop-blur-lg border-t border-white/5 py-3 -mx-4 px-4 mt-6">
        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="flex-1 h-12"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleSaveAll}
            className="flex-1 h-12"
          >
            <Save className="w-5 h-5 mr-2" />
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  );
}
