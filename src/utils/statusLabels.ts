import type { AOTag } from '../services/trackingApi';

/**
 * Status label mappings for display
 */
export const STATUS_LABELS: Record<AOTag, string> = {
  new: 'Nouveau',
  in_progress: 'Réponse en cours',
  negative_analysis: 'Analyse négative',
  analyzing: 'Analyse en cours',
  won: 'Gagné',
  lost: 'Perdu',
};

/**
 * Get the display label for a status code
 */
export function getStatusLabel(code: AOTag): string {
  return STATUS_LABELS[code] || code;
}
