import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/api.services';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

@Component({
  selector: 'app-agence-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-tachometer-alt"></i> Dashboard agence</h1>
      <a routerLink="/agence/vehicules/add" class="btn btn-gold btn-sm"><i class="fas fa-plus"></i> Ajouter un véhicule</a>
    </div>

    <app-state [loading]="loading" [error]="error"></app-state>

    <ng-container *ngIf="!loading && data">
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-car"></i></div>
          <div><h3>Flotte totale</h3><p class="stat-number">{{ data.vehicles?.total || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-check-circle"></i></div>
          <div><h3>Disponibles</h3><p class="stat-number">{{ data.vehicles?.available || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-key"></i></div>
          <div><h3>Loués</h3><p class="stat-number">{{ data.vehicles?.rented || 0 }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
          <div><h3>Revenus</h3><p class="stat-number">{{ data.revenue || 0 }} <small style="font-size:.72rem">TND</small></p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-percentage"></i></div>
          <div><h3>Taux d'occupation</h3><p class="stat-number">{{ data.occupancyRate || 0 }}%</p></div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:1rem">Réservations par statut</h3>
          <div class="bars" *ngIf="chart.length > 0">
            <div class="bar-row" *ngFor="let c of chart">
              <span class="bar-label">{{ c._id | label }}</span>
              <div class="bar-track"><div class="bar-fill" [style.width.%]="(c.count / max) * 100"></div></div>
              <strong>{{ c.count }}</strong>
            </div>
          </div>
          <p class="state-message" *ngIf="chart.length===0" style="padding:1rem">Aucune réservation</p>
        </div>

        <div class="card">
          <h3 style="margin-bottom:1rem">Dernières réservations</h3>
          <div class="recent" *ngFor="let r of data.recentReservations">
            <div>
              <strong>{{ r.vehicle?.brand }} {{ r.vehicle?.model }}</strong>
              <small style="display:block;color:var(--muted)">{{ r.client?.firstName }} {{ r.client?.lastName }} — {{ r.createdAt | date:'dd/MM HH:mm' }}</small>
            </div>
            <span [class]="r.status | badge">{{ r.status | label }}</span>
          </div>
          <p class="state-message" *ngIf="!data.recentReservations?.length" style="padding:1rem">Rien de récent</p>
        </div>
      </div>
    </ng-container>
  </div>
  `,
  styles: [`
    .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }
    @media (max-width:900px){ .grid-2 { grid-template-columns:1fr; } }
    .bar-row { display:flex; align-items:center; gap:.8rem; margin-bottom:.7rem; font-size:.83rem; }
    .bar-label { width:90px; color:var(--muted); }
    .bar-track { flex:1; height:9px; background:var(--bg-dark); border-radius:1rem; overflow:hidden; }
    .bar-fill { height:100%; background:var(--gold); border-radius:1rem; }
    .recent { display:flex; justify-content:space-between; align-items:center; padding:.65rem 0; border-bottom:1px solid rgba(51,65,85,.5); font-size:.87rem; }
    .recent:last-child { border-bottom:none; }
  `]
})
export class AgenceDashboardComponent implements OnInit {
  private dash = inject(DashboardService);
  data: any; loading = false; error = '';

  ngOnInit() {
    this.loading = true;
    this.dash.agency().subscribe({
      next: (d) => { this.data = d; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
  get chart() { return this.data?.reservationsByStatus || []; }
  get max() { return Math.max(1, ...this.chart.map((c: any) => c.count)); }
}
