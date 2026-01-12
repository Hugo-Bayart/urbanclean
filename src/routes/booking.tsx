import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProviders } from '@/store/providers';
import { useOrders } from '@/store/orders';
import { useChat } from '@/store/chat';
import { useAuthStore } from '@/store/auth';
import { ChevronLeft, Calendar, Check, CreditCard, Wallet, ClipboardList } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { cn } from '@/lib/cn';
import type { ServiceSlug, CleaningObjectType, DirtinessLevel, CleaningDetails } from '@/types';

/**
 * Page Booking : flux de réservation en 3 étapes
 * 1. Sélection créneau
 * 2. Sélection service
 * 3. Sélection moyen de paiement
 */
export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { providers, startBooking, updateBooking } = useProviders();

  const provider = providers.find((p) => p.id === id);

  // État local pour les sélections
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceSlug | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'in-app' | 'onsite' | null>(null);
  
  // État pour les détails de nettoyage
  const [objectType, setObjectType] = useState<CleaningObjectType>('vehicle');
  const [surfaceM2, setSurfaceM2] = useState('');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [dirtiness, setDirtiness] = useState<DirtinessLevel>('normal');
  const [notes, setNotes] = useState('');
  
  const { createOrder } = useOrders();
  const { addMessage } = useChat();
  const user = useAuthStore((state) => state.user);

  if (!provider) {
    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center space-y-4">
        <p className="text-gray-400">Prestataire introuvable</p>
        <Button onClick={() => navigate('/client/search')} variant="ghost">
          Retour à la recherche
        </Button>
      </div>
    );
  }

  const selectedServiceData = provider.services.find((s) => s.slug === selectedService);
  
  // Vérifier que les détails de nettoyage sont complets
  const cleaningDetailsComplete = 
    (objectType === 'vehicle' && vehicleMake && vehicleModel) ||
    (objectType === 'house' || objectType === 'apartment' || objectType === 'office') && surfaceM2 ||
    (objectType === 'other' && customLabel);
  
  const canConfirm = selectedSlot && selectedService && paymentMethod && cleaningDetailsComplete;

  const handleConfirm = () => {
    if (!canConfirm) return;

    // Préparer les détails de nettoyage
    const cleaningDetails: CleaningDetails = {
      objectType,
      dirtiness,
      notes: notes || undefined,
    };
    
    if (objectType === 'vehicle') {
      cleaningDetails.vehicleMake = vehicleMake;
      cleaningDetails.vehicleModel = vehicleModel;
      cleaningDetails.vehicleYear = vehicleYear || undefined;
    } else if (objectType === 'house' || objectType === 'apartment' || objectType === 'office') {
      cleaningDetails.surfaceM2 = parseFloat(surfaceM2);
    } else if (objectType === 'other') {
      cleaningDetails.customLabel = customLabel;
    }

    // Créer la commande
    const order = createOrder({
      providerId: provider.id,
      providerName: provider.name,
      clientName: user.name || 'Invité',
      serviceSlug: selectedService!,
      serviceLabel: selectedServiceData?.label,
      slot: selectedSlot!,
      cleaning: cleaningDetails,
      basePrice: selectedServiceData?.priceFrom,
    });

    // Ajouter un message système initial dans le chat
    const objectLabel = 
      objectType === 'vehicle' ? `Véhicule ${vehicleMake} ${vehicleModel}` :
      objectType === 'other' ? customLabel :
      `${objectType === 'house' ? 'Maison' : objectType === 'apartment' ? 'Appartement' : 'Bureau'} (${surfaceM2}m²)`;
    
    const dirtinessLabel = 
      dirtiness === 'light' ? 'Légèrement sale' :
      dirtiness === 'normal' ? 'Salissure normale' :
      dirtiness === 'heavy' ? 'Très sale' :
      'Extrêmement sale';
    
    addMessage({
      conversationId: order.conversationId,
      senderRole: 'system',
      text: `Nouvelle demande de nettoyage :\n📋 ${objectLabel}\n🧹 ${dirtinessLabel}${notes ? `\n💬 ${notes}` : ''}`,
    });

    // Mise à jour du store providers (pour compatibilité)
    startBooking(provider.id);
    updateBooking({
      slot: selectedSlot,
      serviceSlug: selectedService,
      paymentMethod,
    });

    // Navigation vers le chat de la commande
    navigate(`/client/orders/${order.id}/chat`);
  };

  return (
    <div className="pb-32">
      {/* Header fixe */}
      <div className="sticky top-0 z-40 bg-black/70 backdrop-blur-lg border-b border-white/5 -mx-4">
        <div className="h-14 flex items-center px-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="flex-1 text-lg font-semibold text-center pr-8">
            Réserver chez {provider.name}
          </h1>
        </div>
      </div>

      <div className="px-4 pt-2 space-y-6">
        {/* Étape 1 : Créneaux */}
        <Card>
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-accent" />
              1. Choisir un créneau
            </h3>
            <div className="space-y-2">
              {provider.slots.map((slot) => {
                const slotDate = new Date(slot);
                const isSelected = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border transition-all text-left',
                      isSelected
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">
                          {slotDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </div>
                        <div className="text-sm text-gray-400">
                          {slotDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      {isSelected && <Check className="w-5 h-5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Étape 2 : Services */}
        <Card>
          <div className="space-y-3">
            <h3 className="font-semibold">2. Choisir un service</h3>
            <div className="space-y-2">
              {provider.services.map((service) => {
                const isSelected = selectedService === service.slug;
                return (
                  <button
                    key={service.slug}
                    onClick={() => setSelectedService(service.slug)}
                    className={cn(
                      'w-full px-4 py-3 rounded-xl border transition-all text-left',
                      isSelected
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">{service.label}</div>
                        <div className="text-sm text-gray-400">
                          À partir de {service.priceFrom}€
                        </div>
                      </div>
                      {isSelected && <Check className="w-5 h-5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Étape 3 : Détails du nettoyage */}
        <Card>
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-accent" />
              3. Détails du nettoyage
            </h3>
            
            {/* Type d'objet à nettoyer */}
            <div className="space-y-2">
              <label className="block text-sm text-gray-400">Que souhaitez-vous faire nettoyer ?</label>
              <select
                value={objectType}
                onChange={(e) => setObjectType(e.target.value as CleaningObjectType)}
                className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
              >
                <option value="vehicle">Véhicule</option>
                <option value="house">Maison</option>
                <option value="apartment">Appartement</option>
                <option value="office">Bureau</option>
                <option value="other">Autre</option>
              </select>
            </div>

            {/* Champs spécifiques pour véhicule */}
            {objectType === 'vehicle' && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={vehicleMake}
                  onChange={(e) => setVehicleMake(e.target.value)}
                  placeholder="Marque (ex: Renault)"
                  className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  placeholder="Modèle (ex: Clio)"
                  className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  value={vehicleYear}
                  onChange={(e) => setVehicleYear(e.target.value)}
                  placeholder="Année (optionnelle)"
                  className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
              </div>
            )}

            {/* Champs spécifiques pour maison/appartement/bureau */}
            {(objectType === 'house' || objectType === 'apartment' || objectType === 'office') && (
              <div className="space-y-2">
                <label className="block text-sm text-gray-400">Surface approximative</label>
                <input
                  type="number"
                  value={surfaceM2}
                  onChange={(e) => setSurfaceM2(e.target.value)}
                  placeholder="Surface en m²"
                  min="1"
                  className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
              </div>
            )}

            {/* Champs spécifiques pour autre */}
            {objectType === 'other' && (
              <div className="space-y-2">
                <label className="block text-sm text-gray-400">Description de ce que vous voulez nettoyer</label>
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Ex: Terrasse, garage, etc."
                  className="w-full h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
                />
              </div>
            )}

            {/* État de salissure */}
            <div className="space-y-2">
              <label className="block text-sm text-gray-400">État de salissure</label>
              <div className="grid grid-cols-2 gap-2">
                {(['light', 'normal', 'heavy', 'extreme'] as DirtinessLevel[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDirtiness(level)}
                    className={cn(
                      'px-4 py-2 rounded-xl border text-sm transition-all',
                      dirtiness === level
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    )}
                  >
                    {level === 'light' ? '🟢 Léger' :
                     level === 'normal' ? '🟡 Normal' :
                     level === 'heavy' ? '🟠 Très sale' :
                     '🔴 Extrême'}
                  </button>
                ))}
              </div>
            </div>

            {/* Commentaires / précisions */}
            <div className="space-y-2">
              <label className="block text-sm text-gray-400">Commentaires / Précisions</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Vomis sur les sièges arrière, poils de chien, taches importantes..."
                rows={3}
                className="w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 py-2 focus:border-accent focus:outline-none resize-none"
              />
            </div>
          </div>
        </Card>

        {/* Étape 4 : Paiement */}
        <Card>
          <div className="space-y-3">
            <h3 className="font-semibold">4. Mode de paiement</h3>
            <div className="space-y-2">
              <button
                onClick={() => setPaymentMethod('in-app')}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border transition-all text-left',
                  paymentMethod === 'in-app'
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium">Carte bancaire</div>
                      <div className="text-sm text-gray-400">Paiement sécurisé</div>
                    </div>
                  </div>
                  {paymentMethod === 'in-app' && <Check className="w-5 h-5" />}
                </div>
              </button>

              <button
                onClick={() => setPaymentMethod('onsite')}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border transition-all text-left',
                  paymentMethod === 'onsite'
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium">Espèces</div>
                      <div className="text-sm text-gray-400">Paiement après service</div>
                    </div>
                  </div>
                  {paymentMethod === 'onsite' && <Check className="w-5 h-5" />}
                </div>
              </button>
            </div>
          </div>
        </Card>

        {/* Récapitulatif */}
        {canConfirm && selectedServiceData && (
          <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
            <div className="space-y-2">
              <h3 className="font-semibold">Récapitulatif</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Service :</span>
                  <span className="font-medium">{selectedServiceData.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Montant :</span>
                  <span className="font-medium text-accent">À partir de {selectedServiceData.priceFrom}€</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Paiement :</span>
                  <span className="font-medium capitalize">{paymentMethod === 'in-app' ? 'Carte bancaire' : 'Espèces'}</span>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Footer sticky avec CTA */}
      <div className="sticky bottom-0 bg-black/90 backdrop-blur-lg border-t border-white/5 py-3 -mx-4 px-4 mt-6">
        <Button
          fullWidth
          variant="primary"
          onClick={handleConfirm}
          disabled={!canConfirm}
          className="h-12"
        >
          Confirmer la réservation
        </Button>
        {!canConfirm && (
          <p className="text-xs text-gray-500 text-center mt-2">
            Veuillez compléter toutes les étapes
          </p>
        )}
      </div>
    </div>
  );
}
