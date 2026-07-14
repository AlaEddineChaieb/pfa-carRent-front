import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlanService } from '../../core/services/api.services';
import { Plan } from '../../core/models';
import { StateComponent } from '../../shared/state.component';

// ================= PLANS D'ABONNEMENT (admin) =================
@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-crown"></i> Plans d'abonnement</h1>
      <button class="btn btn-gold btn-sm" (click)="creating = !creating"><i class="fas fa-plus"></i> Nouveau plan</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="formError"><i class="fas fa-exclamation-triangle"></i> {{ formError }}</div>

    <div class="card" *ngIf="creating" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:1rem">Créer un plan</h3>
      <div class="form-grid">
        <div class="form-group"><label>Nom *</label><input [(ngModel)]="form.name" placeholder="Starter, Pro, Premium..."></div>
        <div class="form-group"><label>Prix (TND/mois) *</label><input type="number" [(ngModel)]="form.price"></div>
        <div class="form-group"><label>Limite de véhicules</label><input type="number" [(ngModel)]="form.vehicleLimit" placeholder="vide = illimité"></div>
        <div class="form-group"><label>Statistiques avancées</label>
          <select [(ngModel)]="form.analytics"><option [ngValue]="false">Non</option><option [ngValue]="true">Oui</option></select></div>
        <div class="form-group"><label>Accès API</label>
          <select [(ngModel)]="form.apiAccess"><option [ngValue]="false">Non</option><option [ngValue]="true">Oui</option></select></div>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" (click)="creating=false">Annuler</button>
        <button class="btn btn-gold" (click)="create()" [disabled]="saving"><i class="fas fa-save"></i> Créer</button>
      </div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun plan — créez le premier pour que les agences puissent s'abonner" emptyIcon="fa-crown"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Nom</th><th>Prix</th><th>Limite véhicules</th><th>Statistiques</th><th>API</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of list">
            <td><strong>{{ p.name }}</strong></td>
            <td style="color:var(--gold);font-weight:700">{{ p.price }} TND/mois</td>
            <td>{{ p.vehicleLimit || 'Illimité' }}</td>
            <td><i class="fas" [ngClass]="p.analytics ? 'fa-check' : 'fa-times'" [style.color]="p.analytics ? 'var(--success)' : 'var(--muted)'"></i></td>
            <td><i class="fas" [ngClass]="p.apiAccess ? 'fa-check' : 'fa-times'" [style.color]="p.apiAccess ? 'var(--success)' : 'var(--muted)'"></i></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class PlansComponent implements OnInit {
  private svc = inject(PlanService);
  list: Plan[] = []; loading = false; error = ''; feedback = ''; formError = '';
  creating = false; saving = false;
  form: any = { name: '', price: null, vehicleLimit: null, analytics: false, apiAccess: false };

  ngOnInit() { this.load(); }
  load() {
    this.loading = true;
    this.svc.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  create() {
    this.formError = '';
    if (!this.form.name || !this.form.price) { this.formError = 'Nom et prix requis'; return; }
    this.saving = true;
    this.svc.create(this.form).subscribe({
      next: () => { this.saving = false; this.creating = false; this.feedback = 'Plan créé !'; this.form = { name: '', price: null, analytics: false, apiAccess: false }; this.load(); },
      error: (err) => { this.formError = err.error?.message || 'Erreur'; this.saving = false; }
    });
  }
}
