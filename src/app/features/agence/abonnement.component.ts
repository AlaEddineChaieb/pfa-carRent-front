import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlanService, SubscriptionService } from '../../core/services/api.services';
import { Plan } from '../../core/models';
import { StateComponent } from '../../shared/state.component';

// ================= ABONNEMENT AGENCE =================
@Component({
  selector: 'app-abonnement',
  standalone: true,
  imports: [CommonModule, StateComponent],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-crown"></i> Mon abonnement</h1></div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="subError"><i class="fas fa-exclamation-triangle"></i> {{ subError }}</div>

    <!-- Abonnement actuel -->
    <div class="card current" *ngIf="current" style="margin-bottom:1.5rem">
      <div>
        <p style="color:var(--muted);font-size:.8rem">Abonnement actuel</p>
        <h2 style="color:var(--gold)">{{ current.plan?.name || '—' }}</h2>
        <p style="font-size:.85rem;color:var(--muted)" *ngIf="current.endDate">
          Valide jusqu'au {{ current.endDate | date:'dd/MM/yyyy' }}
        </p>
      </div>
      <i class="fas fa-crown" style="font-size:2.4rem;color:var(--gold)"></i>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="plans.length===0"
      emptyText="Aucun plan disponible pour le moment (l'admin doit en créer)" emptyIcon="fa-crown"></app-state>

    <!-- Plans disponibles -->
    <div class="plans" *ngIf="!loading && plans.length > 0">
      <div class="plan card" *ngFor="let p of plans" [class.featured]="p.name.toLowerCase().includes('pro')">
        <h3>{{ p.name }}</h3>
        <p class="plan-price">{{ p.price }} <small>TND/mois</small></p>
        <ul>
          <li><i class="fas fa-car"></i> {{ p.vehicleLimit ? p.vehicleLimit + ' véhicules max' : 'Véhicules illimités' }}</li>
          <li><i class="fas" [ngClass]="p.analytics ? 'fa-check' : 'fa-times off'"></i> Statistiques avancées</li>
          <li><i class="fas" [ngClass]="p.apiAccess ? 'fa-check' : 'fa-times off'"></i> Accès API</li>
        </ul>
        <button class="btn btn-gold" style="width:100%;justify-content:center" (click)="subscribe(p)" [disabled]="subscribing">
          <i class="fas fa-crown"></i> Souscrire
        </button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .current { display:flex; justify-content:space-between; align-items:center; border:1px solid rgba(212,175,55,.4); }
    .plans { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:1.3rem; }
    .plan { text-align:center; }
    .plan.featured { border:1px solid var(--gold); transform:scale(1.02); }
    .plan h3 { font-size:1.1rem; }
    .plan-price { color:var(--gold); font-size:1.8rem; font-weight:800; margin:.7rem 0 1rem; }
    .plan-price small { color:var(--muted); font-size:.8rem; font-weight:400; }
    .plan ul { list-style:none; text-align:left; margin-bottom:1.2rem; }
    .plan li { padding:.4rem 0; font-size:.85rem; color:var(--muted); }
    .plan li i { color:var(--gold); width:20px; }
    .plan li i.off { color:var(--border); }
  `]
})
export class AbonnementComponent implements OnInit {
  private planSvc = inject(PlanService);
  private subSvc = inject(SubscriptionService);

  plans: Plan[] = []; current: any;
  loading = false; error = ''; feedback = ''; subError = ''; subscribing = false;

  ngOnInit() {
    this.loading = true;
    this.planSvc.list().subscribe({
      next: (l) => { this.plans = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
    this.subSvc.mine().subscribe({ next: (s) => (this.current = s), error: () => {} });
  }

  subscribe(p: Plan) {
    if (!confirm(`Souscrire au plan ${p.name} (${p.price} TND/mois) ?`)) return;
    this.subscribing = true; this.subError = '';
    this.subSvc.subscribe({ plan: p._id! }).subscribe({
      next: () => {
        this.subscribing = false; this.feedback = `Abonnement ${p.name} activé !`;
        this.subSvc.mine().subscribe({ next: (s) => (this.current = s), error: () => {} });
      },
      error: (err) => { this.subError = err.error?.message || 'Erreur de souscription'; this.subscribing = false; }
    });
  }
}
