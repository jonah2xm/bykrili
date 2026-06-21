export const formatDZD = (amount: number) =>
  new Intl.NumberFormat('fr-DZ', { style: 'currency', currency: 'DZD', minimumFractionDigits: 0 }).format(amount);

export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const formatDateTime = (date: string | Date) =>
  new Date(date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const formatDuration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h${m > 0 ? m.toString().padStart(2, '0') : ''}` : `${m} min`;
};

export const CATEGORIE_LABELS: Record<string, string> = {
  velo: 'Vélo',
  scooter: 'Scooter',
  piece: 'Pièce détachée',
  accessoire: 'Accessoire',
};

export const STATUT_REPAIR_LABELS: Record<string, string> = {
  en_attente: 'En attente',
  en_cours: 'En cours',
  termine: 'Terminé',
  annule: 'Annulé',
};

export const STATUT_REPAIR_COLORS: Record<string, string> = {
  en_attente: 'bg-amber-500/20 text-amber-400',
  en_cours: 'bg-blue-500/20 text-blue-400',
  termine: 'bg-emerald-500/20 text-emerald-400',
  annule: 'bg-red-500/20 text-red-400',
};

export const ETAT_LOCATION_LABELS: Record<string, string> = {
  disponible: 'Disponible',
  en_location: 'En location',
  endommage: 'Endommagé',
  en_reparation: 'En réparation',
};

export const ETAT_LOCATION_COLORS: Record<string, string> = {
  disponible: 'bg-emerald-500/20 text-emerald-400',
  en_location: 'bg-blue-500/20 text-blue-400',
  endommage: 'bg-red-500/20 text-red-400',
  en_reparation: 'bg-amber-500/20 text-amber-400',
};
