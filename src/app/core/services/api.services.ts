import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  User, Vehicle, Reservation, Tarif, Review, Notif, Message, Maintenance,
  VehicleDoc, Charge, Incident, Leasing, Revenu, Plan, Payment
} from '../models';

const API = environment.apiUrl;

// ================= AUTH =================
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  login(data: { email: string; password: string }) {
    return this.http.post<{ token: string; user: User }>(`${API}/auth/login`, data);
  }
  registerClient(fd: FormData) { return this.http.post(`${API}/auth/register/client`, fd); }
  registerAgency(fd: FormData) { return this.http.post(`${API}/auth/register/agency`, fd); }
  me() { return this.http.get<User>(`${API}/auth/me`); }
  updateMe(fd: FormData) { return this.http.put<User>(`${API}/auth/me`, fd); }

  saveSession(token: string, user: User) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }
  get user(): User | null {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  }
  get isLoggedIn() { return !!localStorage.getItem('token'); }
  logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
  homeFor(role?: string) {
    return role === 'agency' ? '/agence' : (role === 'superadmin' || role === 'admin') ? '/admin' : '/client';
  }
}

// ================= VEHICULES =================
@Injectable({ providedIn: 'root' })
export class VehicleService {
  private http = inject(HttpClient);
  list(filters?: any) { return this.http.get<Vehicle[]>(`${API}/vehicles`, { params: filters || {} }); }
  get(id: string) { return this.http.get<Vehicle>(`${API}/vehicles/${id}`); }
  create(v: Vehicle | FormData) { return this.http.post<Vehicle>(`${API}/vehicles`, v); }
  update(id: string, v: Partial<Vehicle> | FormData) { return this.http.put<Vehicle>(`${API}/vehicles/${id}`, v); }
  couts(id: string) { return this.http.get<any>(`${API}/vehicles/${id}/couts`); }
  remove(id: string) { return this.http.delete(`${API}/vehicles/${id}`); }
  photo(path?: string) {
    // Pas de photo -> image de voiture générique (au lieu du logo)
    if (!path) return 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&auto=format&fit=crop';
    return path.startsWith('http') ? path : `${environment.serverUrl}/${path.replace(/^\/+/, '')}`;
  }
}

// ================= RESERVATIONS / PAIEMENTS / REMBOURSEMENTS =================
@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  create(data: { vehicle: string; startDate: string; endDate: string }) { return this.http.post<Reservation>(`${API}/reservations`, data); }
  createBoutique(data: any) { return this.http.post<Reservation>(`${API}/reservations/boutique`, data); }
  list() { return this.http.get<Reservation[]>(`${API}/reservations`); }
  setStatus(id: string, status: string) { return this.http.patch<Reservation>(`${API}/reservations/${id}/status`, { status }); }
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  create(data: Payment) { return this.http.post(`${API}/payments`, data); }
  byReservation(id: string) { return this.http.get<Payment[]>(`${API}/payments/reservation/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class RefundService {
  private http = inject(HttpClient);
  create(data: { reservation: string; amount: number; reason: string }) { return this.http.post(`${API}/refunds`, data); }
  setStatus(id: string, status: string) { return this.http.patch(`${API}/refunds/${id}`, { status }); }
}

// ================= TARIFS =================
@Injectable({ providedIn: 'root' })
export class TarifService {
  private http = inject(HttpClient);
  byVehicle(vehicleId: string) { return this.http.get<Tarif>(`${API}/tarifs/vehicle/${vehicleId}`); }
  upsert(data: Tarif) { return this.http.post<Tarif>(`${API}/tarifs`, data); }
  calculer(vehicleId: string, body: { dateDebut: string; dateFin: string; options?: any }) {
    return this.http.post<{ jours: number; total: number; detail: any }>(`${API}/tarifs/vehicle/${vehicleId}/calculer`, body);
  }
}

// ================= AVIS =================
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);
  create(data: Review) { return this.http.post(`${API}/reviews`, data); }
  byVehicle(id: string) { return this.http.get<Review[]>(`${API}/reviews/vehicle/${id}`); }
  byAgency(id: string) { return this.http.get<Review[]>(`${API}/reviews/agency/${id}`); }
}

// ================= NOTIFICATIONS =================
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  list() { return this.http.get<Notif[]>(`${API}/notifications`); }
  markRead(id: string) { return this.http.patch(`${API}/notifications/${id}/read`, {}); }
  markAll() { return this.http.patch(`${API}/notifications/read-all`, {}); }
}

// ================= MESSAGES =================
@Injectable({ providedIn: 'root' })
export class MessageService {
  private http = inject(HttpClient);
  send(data: { receiver: string; content: string; reservation?: string }) { return this.http.post<Message>(`${API}/messages`, data); }
  conversation(userId: string) { return this.http.get<Message[]>(`${API}/messages/${userId}`); }
}

// ================= MAINTENANCE / DOCUMENTS / CHARGES / INCIDENTS =================
@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private http = inject(HttpClient);
  list() { return this.http.get<Maintenance[]>(`${API}/maintenance`); }
  add(data: Maintenance) { return this.http.post(`${API}/maintenance`, data); }
  planifier(data: Maintenance) { return this.http.post(`${API}/maintenance/planifier`, data); }
  effectuee(id: string, infos: any = {}) { return this.http.patch(`${API}/maintenance/${id}/effectuee`, infos); }
  byVehicle(id: string) { return this.http.get<Maintenance[]>(`${API}/maintenance/vehicle/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private http = inject(HttpClient);
  list() { return this.http.get<VehicleDoc[]>(`${API}/vehicle-documents`); }
  add(data: VehicleDoc | FormData) { return this.http.post(`${API}/vehicle-documents`, data); }
  byVehicle(id: string) { return this.http.get<VehicleDoc[]>(`${API}/vehicle-documents/vehicle/${id}`); }
  remove(id: string) { return this.http.delete(`${API}/vehicle-documents/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ChargeService {
  private http = inject(HttpClient);
  add(data: Charge) { return this.http.post(`${API}/charges`, data); }
  byVehicle(id: string) { return this.http.get<Charge[]>(`${API}/charges/vehicle/${id}`); }
  coutAnnuel(id: string) { return this.http.get<{ total: number; nombre: number }>(`${API}/charges/vehicle/${id}/cout-annuel`); }
}

@Injectable({ providedIn: 'root' })
export class IncidentService {
  private http = inject(HttpClient);
  create(data: Incident) { return this.http.post(`${API}/incidents`, data); }
  byVehicle(id: string) { return this.http.get<Incident[]>(`${API}/incidents/vehicle/${id}`); }
  setStatus(id: string, status: string) { return this.http.patch(`${API}/incidents/${id}`, { status }); }
}

// ================= LEASING / REVENUS =================
@Injectable({ providedIn: 'root' })
export class LeasingService {
  private http = inject(HttpClient);
  create(data: any) { return this.http.post<Leasing>(`${API}/leasings`, data); }
  list() { return this.http.get<Leasing[]>(`${API}/leasings`); }
  addPaiement(id: string, p: any) { return this.http.post<Leasing>(`${API}/leasings/${id}/paiements`, p); }
}

@Injectable({ providedIn: 'root' })
export class RevenuService {
  private http = inject(HttpClient);
  generer(body: { periodeDebut: string; periodeFin: string; commissionPlateforme?: number }) { return this.http.post<Revenu>(`${API}/revenus/generer`, body); }
  mine() { return this.http.get<Revenu[]>(`${API}/revenus/mine`); }
}

// ================= ABONNEMENTS =================
@Injectable({ providedIn: 'root' })
export class PlanService {
  private http = inject(HttpClient);
  list() { return this.http.get<Plan[]>(`${API}/subscription-plans`); }
  create(p: Plan) { return this.http.post<Plan>(`${API}/subscription-plans`, p); }
}

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private http = inject(HttpClient);
  subscribe(data: { plan: string; paymentMethod?: string }) { return this.http.post(`${API}/subscriptions`, data); }
  mine() { return this.http.get<any>(`${API}/subscriptions/mine`); }
}

// ================= DASHBOARDS / ADMIN =================
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  client() { return this.http.get<any>(`${API}/dashboard/client`); }
  agency() { return this.http.get<any>(`${API}/dashboard/agency`); }
  admin() { return this.http.get<any>(`${API}/dashboard/admin`); }
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  stats() { return this.http.get<any>(`${API}/admin/stats`); }
  pendingAgencies() { return this.http.get<User[]>(`${API}/admin/agencies/pending`); }
  validateAgency(id: string) { return this.http.patch(`${API}/admin/agencies/${id}/validate`, {}); }
  rejectAgency(id: string) { return this.http.patch(`${API}/admin/agencies/${id}/reject`, {}); }
  users(role?: string) { return this.http.get<User[]>(`${API}/admin/users`, { params: role ? { role } : {} }); }
  setUserStatus(id: string, status: string) { return this.http.patch(`${API}/admin/users/${id}/status`, { status }); }
  deleteUser(id: string) { return this.http.delete(`${API}/admin/users/${id}`); }
}
