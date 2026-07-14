import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/api.services';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe } from '../../core/pipes';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StateComponent, LabelPipe],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-tachometer-alt"></i> Vue d'ensemble de la plateforme</h1></div>
    <app-state [loading]="loading" [error]="error"></app-state>

    <ng-container *ngIf="!loading && data">
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-users"></i></div>
          <div><h3>Clients</h3><p class="stat-number">{{ data.users?.clients || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-building"></i></div>
          <div><h3>Agences</h3><p class="stat-number">{{ data.users?.agencies || 0 }}</p></div></div>
        <div class="stat-card" [class.alerte]="data.users?.pendingAgencies > 0">
          <div class="stat-icon"><i class="fas fa-hourglass-half"></i></div>
          <div><h3>Agences en attente</h3><p class="stat-number">{{ data.users?.pendingAgencies || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-car"></i></div>
          <div><h3>Véhicules</h3><p class="stat-number">{{ data.vehicles || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-calendar-alt"></i></div>
          <div><h3>Réservations</h3><p class="stat-number">{{ data.reservations || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
          <div><h3>Volume d'affaires</h3><p class="stat-number">{{ data.revenue || 0 }} <small style="font-size:.72rem">TND</small></p></div></div>
      </div>

      <div class="card" *ngIf="data.users?.pendingAgencies > 0" style="border:1px solid var(--warning);margin-bottom:1.3rem;display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
        <p><i class="fas fa-exclamation-circle" style="color:var(--warning)"></i>
          <strong>{{ data.users.pendingAgencies }}</strong> agence(s) attendent votre validation.</p>
        <a routerLink="/admin/agences" class="btn btn-gold btn-sm">Traiter maintenant</a>
      </div>

      <div class="card">
        <h3 style="margin-bottom:1rem">Réservations par statut</h3>
        <div class="bar-row" *ngFor="let c of chart">
          <span class="bar-label">{{ c._id | label }}</span>
          <div class="bar-track"><div class="bar-fill" [style.width.%]="(c.count / max) * 100"></div></div>
          <strong>{{ c.count }}</strong>
        </div>
        <p class="state-message" *ngIf="chart.length===0" style="padding:1rem">Aucune réservation</p>
      </div>
    </ng-container>
  </div>
  `,
  styles: [`
    .alerte { border:1px solid var(--warning); }
    .bar-row { display:flex; align-items:center; gap:.8rem; margin-bottom:.7rem; font-size:.83rem; }
    .bar-label { width:90px; color:var(--muted); }
    .bar-track { flex:1; height:9px; background:var(--bg-dark); border-radius:1rem; overflow:hidden; }
    .bar-fill { height:100%; background:var(--gold); border-radius:1rem; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private svc = inject(AdminService);
  data: any; loading = false; error = '';

  ngOnInit() {
    this.loading = true;
    this.svc.stats().subscribe({
      next: (d) => { this.data = d; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
  get chart() { return this.data?.reservationsByStatus || []; }
  get max() { return Math.max(1, ...this.chart.map((c: any) => c.count)); }
}
