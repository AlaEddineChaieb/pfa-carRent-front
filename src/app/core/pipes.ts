import { Pipe, PipeTransform } from '@angular/core';

// Libellés français pour tous les statuts backend
const LABELS: Record<string, string> = {
  pending: 'En attente', accepted: 'Acceptée — à payer', confirmed: 'Confirmée', ongoing: 'En cours',
  en_ligne: 'En ligne', boutique: 'Boutique',
  finished: 'Terminée', cancelled: 'Annulée', refused: 'Refusée',
  available: 'Disponible', rented: 'Loué', maintenance: 'Maintenance',
  active: 'Actif', suspended: 'Suspendu', validated: 'Validée', rejected: 'Rejetée',
  paid: 'Payé', failed: 'Échoué', processed: 'Traité',
  valid: 'Valide', expired: 'Expiré',
  planifie: 'Planifié', en_cours: 'En cours', termine: 'Terminé', annule: 'Annulé',
  payee: 'Payée', en_attente: 'En attente', expiree: 'Expirée',
  actif: 'Actif', en_retard: 'En retard', paye: 'Payé', echoue: 'Échoué',
  verse: 'Versé', open: 'Ouvert', resolved: 'Résolu',
  low: 'Faible', medium: 'Moyen', high: 'Élevé',
  essence: 'Essence', diesel: 'Diesel', hybride: 'Hybride', electrique: 'Électrique',
  manuelle: 'Manuelle', automatique: 'Automatique',
  client: 'Client', agency: 'Agence', admin: 'Admin'
};

@Pipe({ name: 'label', standalone: true })
export class LabelPipe implements PipeTransform {
  transform(value?: string): string { return value ? (LABELS[value] || value) : '—'; }
}

// Couleur de badge selon le statut
const COLORS: Record<string, string> = {
  pending: 'orange', accepted: 'gold', confirmed: 'blue', ongoing: 'gold', finished: 'green',
  cancelled: 'gray', refused: 'red', available: 'green', rented: 'gold',
  maintenance: 'orange', active: 'green', suspended: 'red',
  validated: 'green', rejected: 'red', paid: 'green', failed: 'red',
  processed: 'green', valid: 'green', expired: 'red',
  planifie: 'blue', en_cours: 'gold', termine: 'green', annule: 'gray',
  payee: 'green', en_attente: 'orange', expiree: 'red',
  actif: 'green', en_retard: 'red', paye: 'green',
  verse: 'green', open: 'orange', resolved: 'green',
  low: 'green', medium: 'orange', high: 'red'
};

@Pipe({ name: 'badge', standalone: true })
export class BadgePipe implements PipeTransform {
  transform(value?: string): string { return 'badge ' + (value ? (COLORS[value] || 'gray') : 'gray'); }
}
