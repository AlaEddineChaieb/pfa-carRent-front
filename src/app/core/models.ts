// ================= INTERFACES (conformes au backend) =================
export interface User {
  _id: string; email: string; phone?: string;
  role: 'client' | 'agency' | 'admin' | 'superadmin';
  status?: 'active' | 'suspended';
  firstName?: string; lastName?: string; address?: string;
  profileImage?: string; drivingLicenseImage?: string; idCardImage?: string;
  agencyName?: string; ownerName?: string; registrationNumber?: string;
  logo?: string; agencyStatus?: 'pending' | 'validated' | 'rejected';
  createdAt?: string;
}
export const GOUVERNORATS = [
  'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba',
  'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'Manouba', 'Médenine',
  'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse',
  'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
];

export interface Vehicle {
  _id?: string; agency?: any; brand: string; model: string; year?: number;
  plateNumber: string; mileage?: number;
  fuelType?: string; transmission?: string; seats?: number; color?: string;
  pricePerDay: number; caution?: number; extraFees?: number;
  category?: string; description?: string; gouvernorat?: string; ville?: string;
  status?: 'available' | 'rented' | 'maintenance'; active?: boolean; photos?: string[];
}
export interface Reservation {
  _id?: string; reference?: string; client?: any; agency?: any; vehicle?: any;
  startDate: string; endDate: string; totalPrice?: number;
  status?: string; startMileage?: number; endMileage?: number; createdAt?: string;
  source?: string; walkInClient?: { name?: string; phone?: string; email?: string };
}
export interface Tarif {
  _id?: string; vehicle: string; prixParJour: number; prixParSemaine?: number;
  prixParMois?: number; caution?: number; fraisLivraison?: number; fraisRetard?: number;
}
export interface Review { _id?: string; client?: any; vehicle?: any; agency?: string; reservation?: string; rating: number; comment?: string; createdAt?: string; }
export interface Notif { _id: string; title: string; message?: string; type?: string; isRead: boolean; createdAt: string; }
export interface Message { _id?: string; sender: any; receiver: any; content: string; createdAt?: string; }
export interface Maintenance {
  _id?: string; vehicle: string; type: string; description?: string; mileage?: number;
  date?: string; cost?: number; prochaineMaintenance?: string; prochainKilometrage?: number; statut?: string;
}
export interface VehicleDoc { _id?: string; vehicle: any; type: string; fileUrl?: string; expiryDate?: string; status?: string; montant?: number; }
export interface Charge { _id?: string; vehicle: string; type: string; description?: string; montant: number; datePaiement?: string; dateExpiration?: string; statut?: string; }
export interface Incident { _id?: string; vehicle: string; reservation?: string; description: string; date?: string; severity?: string; status?: string; }
export interface Leasing {
  _id?: string; vehicle: any; client: any; montantTotal: number; avance?: number;
  mensualite: number; montantPaye?: number; montantRestant?: number;
  dateDebut: string; dateFin: string; statut?: string; paiements?: any[];
}
export interface Revenu { _id?: string; montantBrut: number; commissionPlateforme?: number; montantNet?: number; nombreReservations?: number; coutDocuments?: number; coutMaintenance?: number; coutCharges?: number; coutTotal?: number; benefice?: number; periodeDebut: string; periodeFin: string; statut?: string; }
export interface Plan { _id?: string; name: string; vehicleLimit?: number; analytics?: boolean; apiAccess?: boolean; price: number; }
export interface Payment { _id?: string; reservation?: string; amount: number; method?: string; status?: string; paymentDate?: string; }
