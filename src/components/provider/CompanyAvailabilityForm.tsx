import { useState } from 'react';
import { useProviderProfile } from '@/store/providerProfile';
import { Calendar, Plus, X } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { cn } from '@/lib/cn';
import { weekdayLabel } from '@/lib/scheduling';
import type { Weekday } from '@/types';

/**
 * Formulaire de gestion des disponibilités
 * Horaires hebdomadaires récurrents + fermetures exceptionnelles
 */

const WEEKDAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function CompanyAvailabilityForm() {
  const { profile, updateBusinessDay, toggleClosedException } = useProviderProfile();
  
  const [newClosedDate, setNewClosedDate] = useState('');

  const handleToggleClosed = (wd: Weekday) => {
    const current = profile.businessHours[wd];
    updateBusinessDay(wd, { closed: !current.closed });
  };

  const handleUpdateOpen = (wd: Weekday, value: string) => {
    updateBusinessDay(wd, { open: value });
  };

  const handleUpdateClose = (wd: Weekday, value: string) => {
    updateBusinessDay(wd, { close: value });
  };

  const handleUpdateLunchStart = (wd: Weekday, value: string) => {
    updateBusinessDay(wd, { lunchStart: value });
  };

  const handleUpdateLunchEnd = (wd: Weekday, value: string) => {
    updateBusinessDay(wd, { lunchEnd: value });
  };

  const handleToggleLunch = (wd: Weekday) => {
    const current = profile.businessHours[wd];
    if (current.lunchStart && current.lunchEnd) {
      // Désactiver la pause
      updateBusinessDay(wd, { lunchStart: undefined, lunchEnd: undefined });
    } else {
      // Activer avec valeurs par défaut
      updateBusinessDay(wd, { lunchStart: '12:00', lunchEnd: '13:00' });
    }
  };

  const handleAddClosedDate = () => {
    if (!newClosedDate) return;
    toggleClosedException(newClosedDate);
    setNewClosedDate('');
  };

  return (
    <div className="space-y-6 mt-4">
      {/* Horaires hebdomadaires */}
      <Card>
        <div className="space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-accent" />
            Horaires hebdomadaires
          </h3>

          <div className="space-y-2">
            {WEEKDAYS.map((wd) => {
              const day = profile.businessHours[wd];
              const hasLunch = !!(day.lunchStart && day.lunchEnd);
              
              return (
                <div key={wd} className="p-3 rounded-xl bg-[#141414] space-y-3">
                  {/* Ligne 1: Nom du jour + toggle fermé */}
                  <div className="flex items-center gap-3">
                    {/* Nom du jour + toggle */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleClosed(wd)}
                        className={cn(
                          'w-11 h-6 rounded-full transition-colors relative',
                          day.closed ? 'bg-white/20' : 'bg-accent'
                        )}
                      >
                        <div
                          className={cn(
                            'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                            day.closed ? 'translate-x-0.5' : 'translate-x-5'
                          )}
                        />
                      </button>
                      <span className={cn(
                        'font-medium',
                        day.closed ? 'text-gray-500' : 'text-white'
                      )}>
                        {weekdayLabel(wd)}
                      </span>
                    </div>
                    
                    {day.closed && (
                      <span className="text-sm text-gray-500">Fermé</span>
                    )}
                  </div>

                  {/* Ligne 2: Inputs horaires (si ouvert) */}
                  {!day.closed && (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="time"
                        value={day.open || ''}
                        onChange={(e) => handleUpdateOpen(wd, e.target.value)}
                        className="h-11 w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none text-sm"
                      />
                      <input
                        type="time"
                        value={day.close || ''}
                        onChange={(e) => handleUpdateClose(wd, e.target.value)}
                        className="h-11 w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none text-sm"
                      />
                    </div>
                  )}

                  {/* Ligne 3: Pause déjeuner (si ouvert) */}
                  {!day.closed && (
                    <div className="space-y-2">
                      <button
                        onClick={() => handleToggleLunch(wd)}
                        className="flex items-center gap-2 text-sm text-gray-400 hover:text-accent transition-colors"
                      >
                        <div className={cn(
                          'w-4 h-4 rounded border transition-all',
                          hasLunch 
                            ? 'bg-accent border-accent' 
                            : 'border-gray-600'
                        )}>
                          {hasLunch && (
                            <svg className="w-full h-full text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        <span>Pause déjeuner</span>
                      </button>

                      {hasLunch && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="time"
                            value={day.lunchStart || ''}
                            onChange={(e) => handleUpdateLunchStart(wd, e.target.value)}
                            placeholder="Début"
                            className="h-11 w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none text-sm"
                          />
                          <input
                            type="time"
                            value={day.lunchEnd || ''}
                            onChange={(e) => handleUpdateLunchEnd(wd, e.target.value)}
                            placeholder="Fin"
                            className="h-11 w-full rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none text-sm"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Fermetures exceptionnelles */}
      <Card>
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Fermetures exceptionnelles</h3>

          {/* Liste des dates fermées */}
          {profile.closedExceptions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.closedExceptions.map((date) => {
                const d = new Date(date + 'T12:00:00'); // Force noon to avoid timezone issues
                return (
                  <div
                    key={date}
                    className="inline-flex items-center gap-2 rounded-full bg-[#262626] px-3 py-1 text-sm"
                  >
                    <span>
                      {d.toLocaleDateString('fr-FR', { 
                        day: 'numeric', 
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                    <button
                      onClick={() => toggleClosedException(date)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4 bg-[#141414] rounded-xl">
              Aucune fermeture exceptionnelle
            </p>
          )}

          {/* Ajouter une date */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <label className="block text-sm text-gray-400">Ajouter un jour fermé</label>
            <div className="flex gap-2">
              <input
                type="date"
                value={newClosedDate}
                onChange={(e) => setNewClosedDate(e.target.value)}
                className="flex-1 h-11 rounded-xl bg-[#1b1b1b] border border-[#2a2a2a] px-3 focus:border-accent focus:outline-none"
              />
              <Button
                variant="primary"
                onClick={handleAddClosedDate}
                disabled={!newClosedDate}
              >
                <Plus className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Aperçu (optionnel) */}
      <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
        <div className="space-y-2">
          <h3 className="font-semibold text-sm">📊 Résumé</h3>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Jours ouverts :</span>
              <span className="font-medium">
                {WEEKDAYS.filter((wd) => !profile.businessHours[wd].closed).length} / 7
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Fermetures exceptionnelles :</span>
              <span className="font-medium">{profile.closedExceptions.length}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
