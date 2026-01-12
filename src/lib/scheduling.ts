import type { ProviderProfileConfig, Weekday } from '@/types';

/**
 * Lib de planification : génération automatique des créneaux
 * basée sur les horaires hebdomadaires et la durée du service
 */

export function weekdayOf(date: Date): Weekday {
  const day = date.getDay(); // 0=dim, 1=lun, ..., 6=sam
  const map: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[day];
}

export function isClosedDate(profile: ProviderProfileConfig, ymd: string): boolean {
  return profile.closedExceptions.includes(ymd);
}

export function parseHHMM(hhmm?: string): { h: number; m: number } | null {
  if (!hhmm) return null;
  const parts = hhmm.split(':');
  if (parts.length !== 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m)) return null;
  return { h, m };
}

export function toLocalYMD(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addMinutes(d: Date, min: number): Date {
  return new Date(d.getTime() + min * 60000);
}

/**
 * Divise un intervalle [start, end] en excluant la pause déjeuner si définie
 * Retourne 1 ou 2 intervalles selon la présence et validité de la pause
 */
function splitByLunch(
  start: Date,
  end: Date,
  lunchStart?: { h: number; m: number } | null,
  lunchEnd?: { h: number; m: number } | null
): Array<{ from: Date; to: Date }> {
  // Pas de pause ou pause invalide
  if (!lunchStart || !lunchEnd) {
    return [{ from: start, to: end }];
  }

  const lunchStartDate = new Date(start);
  lunchStartDate.setHours(lunchStart.h, lunchStart.m, 0, 0);

  const lunchEndDate = new Date(start);
  lunchEndDate.setHours(lunchEnd.h, lunchEnd.m, 0, 0);

  // Pause invalide (fin avant début)
  if (lunchEndDate <= lunchStartDate) {
    return [{ from: start, to: end }];
  }

  // Pause complètement en dehors de l'intervalle
  if (lunchEndDate <= start || lunchStartDate >= end) {
    return [{ from: start, to: end }];
  }

  const intervals: Array<{ from: Date; to: Date }> = [];

  // Intervalle avant la pause
  if (start < lunchStartDate && lunchStartDate < end) {
    intervals.push({ from: start, to: lunchStartDate });
  }

  // Intervalle après la pause
  if (start < lunchEndDate && lunchEndDate < end) {
    intervals.push({ from: lunchEndDate, to: end });
  }

  // Si aucun intervalle valide, retourner l'intervalle original
  return intervals.length > 0 ? intervals : [{ from: start, to: end }];
}

/**
 * Calcule les créneaux disponibles pour un service donné,
 * sur une fenêtre de `days` à partir de `fromDate` (inclus).
 * Génère des slots contigus de `serviceDurationMin` entre "open" et "close".
 * Exclut les jours fermés hebdo + fermetures exceptionnelles + pause déjeuner.
 */
export function computeServiceSlots(
  profile: ProviderProfileConfig,
  serviceDurationMin: number,
  fromDate: Date,
  days: number,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  
  for (let i = 0; i < days; i++) {
    const day = new Date(fromDate.getTime());
    day.setDate(day.getDate() + i);

    const ymd = toLocalYMD(day);
    
    // Vérifier si c'est une fermeture exceptionnelle
    if (isClosedDate(profile, ymd)) {
      result[ymd] = [];
      continue;
    }

    // Récupérer les horaires du jour de la semaine
    const wd = weekdayOf(day);
    const b = profile.businessHours[wd];
    
    if (!b || b.closed || !b.open || !b.close) {
      result[ymd] = [];
      continue;
    }

    const open = parseHHMM(b.open);
    const close = parseHHMM(b.close);
    
    if (!open || !close) {
      result[ymd] = [];
      continue;
    }

    // Créer les créneaux pour ce jour
    const start = new Date(day);
    start.setHours(open.h, open.m, 0, 0);
    
    const end = new Date(day);
    end.setHours(close.h, close.m, 0, 0);

    // Parser la pause déjeuner si définie
    const lunchStart = parseHHMM(b.lunchStart);
    const lunchEnd = parseHHMM(b.lunchEnd);

    // Diviser l'intervalle en excluant la pause
    const intervals = splitByLunch(start, end, lunchStart, lunchEnd);

    const slots: string[] = [];
    
    // Générer les créneaux pour chaque intervalle
    for (const { from, to } of intervals) {
      let t = new Date(from);
      while (addMinutes(t, serviceDurationMin) <= to) {
        slots.push(new Date(t).toISOString());
        t = addMinutes(t, serviceDurationMin);
      }
    }
    
    result[ymd] = slots;
  }
  
  return result;
}

/**
 * Helper pour obtenir le nom du jour en français
 */
export function weekdayLabel(wd: Weekday): string {
  const labels: Record<Weekday, string> = {
    mon: 'Lundi',
    tue: 'Mardi',
    wed: 'Mercredi',
    thu: 'Jeudi',
    fri: 'Vendredi',
    sat: 'Samedi',
    sun: 'Dimanche',
  };
  return labels[wd];
}
