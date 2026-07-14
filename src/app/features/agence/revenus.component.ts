import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RevenuService } from '../../core/services/api.services';
import { Revenu } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= REVENUS AGENCE =================
// Génère un rapport de revenus sur une période (agrégation des réservations terminées)
@Component({
  selector: 'app-revenus',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-chart-line"></i> Mes revenus</h1></div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="genError"><i class="fas fa-exclamation-triangle"></i> {{ genError }}</div>

    <!-- Génération d'un rapport -->
    <div class="card" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:.4rem">Générer un rapport de revenus</h3>
      <p style="color:var(--muted);font-size:.82rem;margin-bottom:1rem">
        Agrège toutes vos réservations terminées sur la période, déduit la commission plateforme, et calcule votre revenu net.
      </p>
      <div class="form-grid">
        <div class="form-group"><label>Début de période *</label><input type="date" [(ngModel)]="periodeDebut"></div>
        <div class="form-group"><label>Fin de période *</label><input type="date" [(ngModel)]="periodeFin"></div>
        <div class="form-group"><label>Commission plateforme (%)</label><input type="number" [(ngModel)]="commission" min="0" max="100"></div>
        <div class="form-group" style="justify-content:flex-end">
          <button class="btn btn-gold" (click)="generer()" [disabled]="generating">
            <i class="fas" [ngClass]="generating ? 'fa-spinner fa-spin' : 'fa-bolt'"></i> Générer
          </button>
        </div>
      </div>
    </div>

    <!-- Totaux -->
    <div class="stats-grid" *ngIf="list.length > 0">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
        <div><h3>Total brut</h3><p class="stat-number">{{ totalBrut }} <small style="font-size:.72rem">TND</small></p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-hand-holding-usd"></i></div>
        <div><h3>Total net (après commission)</h3><p class="stat-number">{{ totalNet }} <small style="font-size:.72rem">TND</small></p></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.12);color:var(--error)"><i class="fas fa-receipt"></i></div>
        <div><h3>Total coûts</h3><p class="stat-number">{{ totalCouts }} <small style="font-size:.72rem">TND</small></p></div></div>
      <div class="stat-card" style="border:1px solid var(--gold)"><div class="stat-icon"><i class="fas fa-chart-pie"></i></div>
        <div><h3>Bénéfice réel</h3><p class="stat-number" [style.color]="totalBenefice >= 0 ? 'var(--success)' : 'var(--error)'">{{ totalBenefice }} <small style="font-size:.72rem">TND</small></p></div></div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun rapport — générez votre premier rapport de revenus" emptyIcon="fa-chart-line"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Période</th><th>Locations</th><th>Brut</th><th>Net</th><th>Coûts</th><th>Bénéfice</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <ng-container *ngFor="let r of list">
            <tr>
              <td>{{ r.periodeDebut | date:'dd/MM/yy' }} → {{ r.periodeFin | date:'dd/MM/yy' }}</td>
              <td>{{ r.nombreReservations || 0 }}</td>
              <td>{{ r.montantBrut }} TND</td>
              <td style="color:var(--gold);font-weight:700">{{ r.montantNet }} TND</td>
              <td style="color:var(--error)">- {{ r.coutTotal || 0 }} TND</td>
              <td style="font-weight:800" [style.color]="(r.benefice||0) >= 0 ? 'var(--success)' : 'var(--error)'">
                {{ r.benefice ?? r.montantNet }} TND</td>
              <td><span [class]="r.statut | badge">{{ r.statut | label }}</span></td>
              <td><button class="btn btn-ghost btn-sm" (click)="detail = detail === r._id ? '' : (r._id || '')" title="Détail">
                <i class="fas" [ngClass]="detail === r._id ? 'fa-chevron-up' : 'fa-chevron-down'"></i></button></td>
            </tr>
            <tr *ngIf="detail === r._id">
              <td colspan="8" style="background:var(--bg-dark)">
                <div class="detail-grid">
                  <div>
                    <p class="dt">Revenus</p>
                    <p>{{ r.nombreReservations || 0 }} location(s) terminée(s) : <strong>{{ r.montantBrut }} TND</strong></p>
                    <p>Commission plateforme ({{ r.commissionPlateforme }}%) : <span style="color:var(--error)">- {{ r.montantBrut - (r.montantNet || 0) | number:'1.0-1' }} TND</span></p>
                    <p>Revenu net : <strong style="color:var(--gold)">{{ r.montantNet }} TND</strong></p>
                  </div>
                  <div>
                    <p class="dt">Couts de la periode</p>
                    <p>Documents (assurance, vignette...) : <span style="color:var(--error)">- {{ r.coutDocuments || 0 }} TND</span></p>
                    <p>Maintenance (vidange, pneus...) : <span style="color:var(--error)">- {{ r.coutMaintenance || 0 }} TND</span></p>
                    <p>Autres charges : <span style="color:var(--error)">- {{ r.coutCharges || 0 }} TND</span></p>
                  </div>
                  <div class="benef">
                    <p class="dt">Benefice reel</p>
                    <p style="font-size:.8rem;color:var(--muted)">{{ r.montantNet }} - {{ r.coutTotal || 0 }} =</p>
                    <p style="font-size:1.5rem;font-weight:800" [style.color]="(r.benefice||0) >= 0 ? 'var(--success)' : 'var(--error)'">
                      {{ r.benefice ?? r.montantNet }} TND</p>
                  </div>
                </div>
              </td>
            </tr>
          </ng-container>
        </tbody>
      </table>
    </div>
  </div>
  `,
  styles: [`
    .detail-grid { display:grid; grid-template-columns:1fr 1fr 200px; gap:1.5rem; padding:1rem .5rem; }
    @media (max-width:800px){ .detail-grid { grid-template-columns:1fr; } }
    .detail-grid p { font-size:.85rem; margin-bottom:.4rem; color:var(--text); }
    .dt { font-weight:700; color:var(--gold); margin-bottom:.6rem !important; }
    .benef { text-align:center; border-left:1px solid var(--border); padding-left:1rem; }
    @media (max-width:800px){ .benef { border-left:none; padding-left:0; } }
  `]
})
export class RevenusComponent implements OnInit {
  private svc = inject(RevenuService);
  list: Revenu[] = [];
  loading = false; error = ''; feedback = ''; genError = '';
  generating = false;
  periodeDebut = ''; periodeFin = ''; commission = 10;

  ngOnInit() { this.load(); }
  load() {
    this.loading = true;
    this.svc.mine().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  detail = '';
  get totalBrut() { return this.list.reduce((s, r) => s + (r.montantBrut || 0), 0); }
  get totalCouts() { return this.list.reduce((s, r: any) => s + (r.coutTotal || 0), 0); }
  get totalBenefice() { return this.list.reduce((s, r: any) => s + (r.benefice ?? r.montantNet ?? 0), 0); }
  get totalNet() { return this.list.reduce((s, r) => s + (r.montantNet || 0), 0); }

  generer() {
    this.genError = '';
    if (!this.periodeDebut || !this.periodeFin) { this.genError = 'Choisissez la période'; return; }
    this.generating = true;
    this.svc.generer({ periodeDebut: this.periodeDebut, periodeFin: this.periodeFin, commissionPlateforme: this.commission }).subscribe({
      next: () => { this.generating = false; this.feedback = 'Rapport généré !'; setTimeout(() => (this.feedback = ''), 3000); this.load(); },
      error: (err) => { this.genError = err.error?.message || 'Erreur de génération'; this.generating = false; }
    });
  }
}
