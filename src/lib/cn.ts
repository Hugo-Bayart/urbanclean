import { clsx, type ClassValue } from 'clsx';

/**
 * Helper pour merger des classes Tailwind
 * Utilise clsx pour combiner les classes conditionnellement
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
