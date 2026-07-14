import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService, AuthService } from '../../core/services/api.services';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-tachometer-alt"></i> Bonjour {{ auth.user?.firstName }} !</h1>
      <a routerLink="/vehicules" class="btn btn-gold btn-sm"><i class="fas fa-search"></i> Trouver un véhicule</a>
    </div>

    <app-state [loading]="loading" [error]="error"></app-state>

    <ng-container *ngIf="!loading && data">
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-calendar-alt"></i></div>
          <div><h3>Réservations totales</h3><p class="stat-number">{{ total }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-hourglass-half"></i></div>
          <div><h3>En attente</h3><p class="stat-number">{{ count('pending') }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-car-side"></i></div>
          <div><h3>En cours</h3><p class="stat-number">{{ count('ongoing') }}</p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
          <div><h3>Total dépensé</h3><p class="stat-number">{{ data.totalSpent || 0 }} <small style="font-size:.75rem">TND</small></p></div></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:1rem">Dernières réservations</h3>
        <div class="table-container" *ngIf="data.recentReservations?.length">
          <table class="table">
            <thead><tr><th>Référence</th><th>Véhicule</th><th>Dates</th><th>Prix</th><th>Statut</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of data.recentReservations">
                <td>{{ r.reference }}</td>
                <td>{{ r.vehicle?.brand }} {{ r.vehicle?.model }}</td>
                <td>{{ r.startDate | date:'dd/MM' }} → {{ r.endDate | date:'dd/MM/yy' }}</td>
                <td style="color:var(--gold);font-weight:700">{{ r.totalPrice }} TND</td>
                <td><span [class]="r.status | badge">{{ r.status | label }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="state-message" *ngIf="!data.recentReservations?.length" style="padding:1.4rem">
          Aucune réservation — <a routerLink="/vehicules">trouvez votre premier véhicule</a>
        </p>
      </div>
    </ng-container>
  </div>
  `
})
export class ClientDashboardComponent implements OnInit {
  auth = inject(AuthService);
  private dash = inject(DashboardService);
  data: any; loading = false; error = '';

  ngOnInit() {
    this.loading = true;
    this.dash.client().subscribe({
      next: (d) => { this.data = d; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
  get total() { return (this.data?.reservationsByStatus || []).reduce((s: number, r: any) => s + r.count, 0); }
  count(status: string) { return (this.data?.reservationsByStatus || []).find((r: any) => r._id === status)?.count || 0; }
}
