import { useState } from 'react';
import { useProviderProfile } from '@/store/providerProfile';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

/**
 * Formulaire de gestion des services (version simple)
 * Titre libre + durée en minutes + prix optionnel
 */
export function CompanyServicesForm() {
  const { profile, addService, updateService, removeService } = useProviderProfile();
  
  // États pour le formulaire d'ajout
  const [newTitle, setNewTitle] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newPrice, setNewPrice] = useState('');
  
  // État pour l'édition inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const handleAdd = () => {
    if (!newTitle.trim() || !newDuration) {
      alert('Titre et durée sont requis');
      return;
    }
    
    const duration = parseInt(newDuration, 10);
    if (isNaN(duration) || duration < 5) {
      alert('Durée doit être au moins 5 minutes');
      return;
    }
    
    const price = newPrice ? parseFloat(newPrice) : undefined;
    if (newPrice && (isNaN(price!) || price! <= 0)) {
      alert('Prix invalide');
      return;
    }
    
    addService({
      title: newTitle.trim(),
      durationMin: duration,
      priceFrom: price,
    });
    
    // Reset form
    setNewTitle('');
    setNewDuration('');
    setNewPrice('');
  };

  const startEdit = (id: string, title: string, duration: number, price?: number) => {
    setEditingId(id);
    setEditTitle(title);
    setEditDuration(duration.toString());
    setEditPrice(price?.toString() || '');
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editDuration) {
      alert('Titre et durée sont requis');
      return;
    }
    
    const duration = parseInt(editDuration, 10);
    if (isNaN(duration) || duration < 5) {
      alert('Durée doit être au moins 5 minutes');
      return;
    }
    
    const price = editPrice ? parseFloat(editPrice) : undefined;
    if (editPrice && (isNaN(price!) || price! <= 0)) {
      alert('Prix invalide');
      return;
    }
    
    updateService(id, {
      title: editTitle.trim(),
      durationMin: duration,
      priceFrom: price,
    });
    
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <div className="space-y-6 mt-4">
      <Card>
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Services proposés</h3>

          {/* Liste des services */}
          {profile.services.length > 0 ? (
            <div className="space-y-2">
              {profile.services.map((service) => (
                <div key={service.id}>
                  {editingId === service.id ? (
                    // Mode édition
                    <div className="rounded-2xl bg-[#1a1a1a] p-4 space-y-3 border-2 border-accent">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Titre du service"
                        className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Durée (min)</label>
                          <input
                            type="number"
                            value={editDuration}
                            onChange={(e) => setEditDuration(e.target.value)}
                            min="5"
                            className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Prix (€)</label>
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            placeholder="Optionnel"
                            className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="primary"
                          onClick={() => saveEdit(service.id)}
                          fullWidth
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Sauvegarder
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={cancelEdit}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // Mode affichage
                    <div className="rounded-2xl bg-[#1a1a1a] p-4 flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">{service.title}</div>
                        <div className="text-sm text-gray-400 flex items-center gap-3 mt-1">
                          <span>⏱️ {service.durationMin} min</span>
                          {service.priceFrom !== undefined && (
                            <span>💰 À partir de {service.priceFrom}€</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(service.id, service.title, service.durationMin, service.priceFrom)}
                          className="p-2 hover:bg-white/5 rounded-lg transition-colors text-accent"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Supprimer "${service.title}" ?`)) {
                              removeService(service.id);
                            }
                          }}
                          className="p-2 hover:bg-white/5 rounded-lg transition-colors text-red-400"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-8 bg-[#141414] rounded-xl">
              Aucun service ajouté
            </p>
          )}

          {/* Formulaire d'ajout */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <label className="block text-sm text-gray-400">Ajouter un service</label>
            
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex: Nettoyage complet appartement"
              className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none transition-colors"
            />
            
            <input
              type="number"
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              placeholder="Durée (min)"
              min="5"
              className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
            />
            
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Prix € (opt.)"
              className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
            />
            
            <Button
              variant="primary"
              onClick={handleAdd}
              disabled={!newTitle.trim() || !newDuration}
              fullWidth
            >
              <Plus className="w-5 h-5 mr-2" />
              Ajouter le service
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
