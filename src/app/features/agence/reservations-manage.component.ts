import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReservationService, VehicleService } from '../../core/services/api.services';
import { Vehicle } from '../../core/models';
import { Reservation } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= GESTION RESERVATIONS (agence) =================
// pending -> confirmed/refused ; confirmed -> ongoing ; ongoing -> finished
@Component({
  selector: 'app-reservations-manage',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-calendar-alt"></i> Réservations</h1>
      <button class="btn btn-gold btn-sm" (click)="boutiqueOpen = !boutiqueOpen">
        <i class="fas fa-store"></i> Réservation boutique</button>
    </div>

    <!-- ===== RESERVATION EN BOUTIQUE (client au comptoir) ===== -->
    <div class="card" *ngIf="boutiqueOpen" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:.4rem"><i class="fas fa-store" style="color:var(--gold)"></i> Nouvelle réservation en boutique</h3>
      <p style="color:var(--muted);font-size:.82rem;margin-bottom:1rem">
        Client au comptoir, paiement sur place — la réservation est directement confirmée et bloque la disponibilité du véhicule.</p>
      <div class="form-grid">
        <div class="form-group"><label>Véhicule *</label>
          <select [(ngModel)]="b.vehicle">
            <option value="">— Choisir —</option>
            <option *ngFor="let v of vehicles" [value]="v._id">{{ v.brand }} {{ v.model }} ({{ v.plateNumber }})</option>
          </select></div>
        <div class="form-group"><label>Date début *</label><input type="date" [(ngModel)]="b.startDate"></div>
        <div class="form-group"><label>Date fin *</label><input type="date" [(ngModel)]="b.endDate" [min]="b.startDate"></div>
        <div class="form-group"><label>Nom du client *</label><input [(ngModel)]="b.clientName" placeholder="Mohamed Ben Ali"></div>
        <div class="form-group"><label>Téléphone *</label><input [(ngModel)]="b.clientPhone" placeholder="55 123 456"></div>
        <div class="form-group"><label>Email (optionnel)</label><input [(ngModel)]="b.clientEmail"></div>
        <div class="form-group"><label>Paiement</label>
          <select [(ngModel)]="b.paymentMethod">
            <option value="especes">Espèces</option><option value="carte">Carte (TPE)</option>
          </select></div>
      </div>
      <div class="alert error" *ngIf="bError" style="margin-top:.9rem">{{ bError }}</div>
      <div class="form-actions">
        <button class="btn btn-ghost" (click)="boutiqueOpen=false">Annuler</button>
        <button class="btn btn-gold" (click)="createBoutique()" [disabled]="bSaving">
          <i class="fas" [ngClass]="bSaving ? 'fa-spinner fa-spin' : 'fa-check'"></i> Enregistrer la réservation</button>
      </div>
    </div>

    <div class="tabs">
      <button [class.active]="filter===''" (click)="filter=''">Toutes ({{ list.length }})</button>
      <button [class.active]="filter==='pending'" (click)="filter='pending'">En attente ({{ countBy('pending') }})</button>
      <button [class.active]="filter==='accepted'" (click)="filter='accepted'">À payer ({{ countBy('accepted') }})</button>
      <button [class.active]="filter==='confirmed'" (click)="filter='confirmed'">Confirmées ({{ countBy('confirmed') }})</button>
      <button [class.active]="filter==='ongoing'" (click)="filter='ongoing'">En cours ({{ countBy('ongoing') }})</button>
      <button [class.active]="filter==='finished'" (click)="filter='finished'">Terminées ({{ countBy('finished') }})</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <app-state [loading]="loading" [error]="error" [empty]="filtered.length===0"
      emptyText="Aucune réservation dans cette catégorie" emptyIcon="fa-calendar"></app-state>

    <div class="table-container" *ngIf="!loading && filtered.length > 0">
      <table class="table">
        <thead><tr><th>Réf.</th><th>Client</th><th>Véhicule</th><th>Dates</th><th>Prix</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let r of filtered">
            <td>{{ r.reference }}</td>
            <td>
              {{ r.client ? (r.client.firstName + ' ' + r.client.lastName) : (r.walkInClient?.name || '—') }}
              <span class="badge gray" *ngIf="r.source==='boutique'" style="margin-left:.4rem"><i class="fas fa-store"></i> Boutique</span>
              <br><small style="color:var(--muted)">{{ r.client?.phone || r.walkInClient?.phone }}</small>
            </td>
            <td>{{ r.vehicle?.brand }} {{ r.vehicle?.model }}</td>
            <td>{{ r.startDate | date:'dd/MM/yy' }} → {{ r.endDate | date:'dd/MM/yy' }}</td>
            <td style="color:var(--gold);font-weight:700">{{ r.totalPrice }} TND</td>
            <td><span [class]="r.status | badge">{{ r.status | label }}</span></td>
            <td>
              <div style="display:flex;gap:.35rem;flex-wrap:wrap">
                <button class="btn btn-gold btn-sm" *ngIf="r.status==='pending'" (click)="set(r,'accepted')" title="Accepter (le client devra payer en ligne)"><i class="fas fa-check"></i> Accepter</button>
                <button class="btn btn-danger btn-sm" *ngIf="r.status==='pending'" (click)="set(r,'refused')" title="Refuser"><i class="fas fa-times"></i></button>
                <button class="btn btn-gold btn-sm" *ngIf="r.status==='confirmed'" (click)="set(r,'ongoing')" title="Démarrer la location"><i class="fas fa-play"></i></button>
                <button class="btn btn-gold btn-sm" *ngIf="r.status==='ongoing'" (click)="set(r,'finished')" title="Terminer la location"><i class="fas fa-flag-checkered"></i></button>
                <a class="btn btn-ghost btn-sm" [routerLink]="['/agence/messages', clientId(r)]" *ngIf="clientId(r)" title="Contacter le client"><i class="fas fa-comments"></i></a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class ReservationsManageComponent implements OnInit {
  private svc = inject(ReservationService);
  private vs = inject(VehicleService);
  list: Reservation[] = []; vehicles: Vehicle[] = [];
  loading = false; error = ''; feedback = ''; filter = '';
  boutiqueOpen = false; bSaving = false; bError = '';
  b: any = { vehicle: '', startDate: '', endDate: '', clientName: '', clientPhone: '', clientEmail: '', paymentMethod: 'especes' };

  ngOnInit() {
    this.load();
    this.vs.list().subscribe({ next: (l) => (this.vehicles = l), error: () => {} });
  }

  createBoutique() {
    this.bError = '';
    if (!this.b.vehicle || !this.b.startDate || !this.b.endDate || !this.b.clientName || !this.b.clientPhone) {
      this.bError = 'Tous les champs marqués * sont requis'; return;
    }
    this.bSaving = true;
    this.svc.createBoutique(this.b).subscribe({
      next: () => {
        this.bSaving = false; this.boutiqueOpen = false;
        this.feedback = 'Réservation boutique enregistrée — véhicule bloqué sur ces dates';
        this.b = { vehicle: '', startDate: '', endDate: '', clientName: '', clientPhone: '', clientEmail: '', paymentMethod: 'especes' };
        setTimeout(() => (this.feedback = ''), 4000);
        this.load();
      },
      error: (err) => { this.bError = err.error?.message || 'Erreur'; this.bSaving = false; }
    });
  }
  load() {
    this.loading = true; this.error = '';
    this.svc.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
  get filtered() { return this.filter ? this.list.filter((r) => r.status === this.filter) : this.list; }
  countBy(s: string) { return this.list.filter((r) => r.status === s).length; }
  clientId(r: Reservation) { return typeof r.client === 'string' ? r.client : r.client?._id; }

  set(r: Reservation, status: string) {
    this.svc.setStatus(r._id!, status).subscribe({
      next: () => { this.feedback = 'Statut mis à jour'; setTimeout(() => (this.feedback = ''), 3000); this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
