import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MaintenanceService, VehicleService } from '../../core/services/api.services';
import { Maintenance, Vehicle } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// Types d'entretien prédéfinis
const TYPES = [
  'Vidange', 'Changement roues / pneus', 'Freins (plaquettes / disques)',
  'Filtres (air, huile, habitacle)', 'Courroie de distribution', 'Batterie',
  'Climatisation', 'Amortisseurs', 'Révision générale', 'Autre'
];

// ================= MAINTENANCE — VUE GLOBALE FLOTTE =================
@Component({
  selector: 'app-maintenance-globale',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-wrench"></i> Maintenance de la flotte</h1>
      <button class="btn btn-gold btn-sm" (click)="creating = !creating"><i class="fas fa-plus"></i> Nouvel entretien</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="formError"><i class="fas fa-exclamation-triangle"></i> {{ formError }}</div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-list"></i></div>
        <div><h3>Total entretiens</h3><p class="stat-number">{{ list.length }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-clock"></i></div>
        <div><h3>Planifiés</h3><p class="stat-number">{{ countBy('planifie') }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-check"></i></div>
        <div><h3>Terminés</h3><p class="stat-number">{{ countBy('termine') }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
        <div><h3>Coût total</h3><p class="stat-number">{{ totalCost }} <small style="font-size:.72rem">TND</small></p></div></div>
    </div>

    <!-- Formulaire -->
    <div class="card" *ngIf="creating" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:1rem">Enregistrer / planifier un entretien</h3>
      <div class="form-grid">
        <div class="form-group"><label>Véhicule *</label>
          <select [(ngModel)]="form.vehicle">
            <option value="">— Choisir —</option>
            <option *ngFor="let v of vehicles" [value]="v._id">{{ v.brand }} {{ v.model }} ({{ v.plateNumber }})</option>
          </select></div>
        <div class="form-group"><label>Type *</label>
          <select [(ngModel)]="form.type">
            <option value="">— Choisir —</option>
            <option *ngFor="let t of types" [value]="t">{{ t }}</option>
          </select></div>
        <div class="form-group"><label>Coût (TND)</label><input type="number" [(ngModel)]="form.cost"></div>
        <div class="form-group"><label>Kilométrage actuel</label><input type="number" [(ngModel)]="form.mileage"></div>
        <div class="form-group"><label>Prochain entretien (date)</label><input type="date" [(ngModel)]="form.prochaineMaintenance"></div>
        <div class="form-group"><label>Prochain entretien (km)</label><input type="number" [(ngModel)]="form.prochainKilometrage"></div>
        <div class="form-group full"><label>Description</label><input [(ngModel)]="form.description" placeholder="Détails, pièces changées..."></div>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" (click)="save(true)"><i class="fas fa-clock"></i> Planifier (à faire)</button>
        <button class="btn btn-gold" (click)="save(false)"><i class="fas fa-check"></i> Enregistrer (déjà effectué)</button>
      </div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun entretien enregistré — commencez par une vidange 😉" emptyIcon="fa-wrench"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Véhicule</th><th>Type</th><th>Date</th><th>Km</th><th>Coût</th><th>Prochain entretien</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let x of list">
            <td><strong>{{ x.vehicle?.brand }} {{ x.vehicle?.model }}</strong><br>
              <small style="color:var(--muted)">{{ x.vehicle?.plateNumber }}</small></td>
            <td>{{ x.type }}<br><small style="color:var(--muted)">{{ x.description }}</small></td>
            <td>{{ x.date | date:'dd/MM/yy' }}</td>
            <td>{{ x.mileage ? (x.mileage | number) + ' km' : '—' }}</td>
            <td>{{ x.cost ? x.cost + ' TND' : '—' }}</td>
            <td><small>
              {{ x.prochaineMaintenance ? (x.prochaineMaintenance | date:'dd/MM/yy') : '' }}
              {{ x.prochainKilometrage ? '· ' + (x.prochainKilometrage | number) + ' km' : '' }}
              {{ !x.prochaineMaintenance && !x.prochainKilometrage ? '—' : '' }}
            </small></td>
            <td><span [class]="x.statut | badge">{{ x.statut | label }}</span></td>
            <td><button class="btn btn-gold btn-sm" *ngIf="x.statut==='planifie' || x.statut==='en_cours'"
              (click)="effectuee(x)" title="Marquer effectué"><i class="fas fa-check"></i></button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class MaintenanceGlobaleComponent implements OnInit {
  private svc = inject(MaintenanceService);
  private vs = inject(VehicleService);

  types = TYPES;
  list: any[] = []; vehicles: Vehicle[] = [];
  loading = false; error = ''; feedback = ''; formError = '';
  creating = false;
  form: any = { vehicle: '', type: '', description: '', cost: null, mileage: null, prochaineMaintenance: '', prochainKilometrage: null };

  ngOnInit() {
    this.load();
    this.vs.list().subscribe({ next: (l) => (this.vehicles = l), error: () => {} });
  }
  load() {
    this.loading = true;
    this.svc.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  countBy(s: string) { return this.list.filter((x) => x.statut === s).length; }
  get totalCost() { return this.list.reduce((s, x) => s + (x.cost || 0), 0); }

  save(planifier: boolean) {
    this.formError = '';
    if (!this.form.vehicle || !this.form.type) { this.formError = 'Véhicule et type requis'; return; }
    const req = planifier ? this.svc.planifier(this.form) : this.svc.add(this.form);
    req.subscribe({
      next: () => {
        this.creating = false; this.feedback = planifier ? 'Entretien planifié' : 'Entretien enregistré';
        this.form = { vehicle: '', type: '', description: '' };
        setTimeout(() => (this.feedback = ''), 3500); this.load();
      },
      error: (err) => (this.formError = err.error?.message || 'Erreur')
    });
  }
  effectuee(x: Maintenance) {
    this.svc.effectuee(x._id!).subscribe({
      next: () => { this.feedback = 'Entretien marqué effectué'; setTimeout(() => (this.feedback = ''), 3000); this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
