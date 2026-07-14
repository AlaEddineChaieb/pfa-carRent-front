import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeasingService, VehicleService } from '../../core/services/api.services';
import { Leasing, Vehicle } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= LEASING (location longue durée) =================
@Component({
  selector: 'app-leasing',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-file-signature"></i> Contrats de leasing</h1>
      <button class="btn btn-gold btn-sm" (click)="creating = !creating"><i class="fas fa-plus"></i> Nouveau contrat</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="formError"><i class="fas fa-exclamation-triangle"></i> {{ formError }}</div>

    <!-- Formulaire création -->
    <div class="card" *ngIf="creating" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:1rem">Nouveau contrat de leasing</h3>
      <div class="form-grid">
        <div class="form-group"><label>Véhicule *</label>
          <select [(ngModel)]="form.vehicle">
            <option value="">— Choisir —</option>
            <option *ngFor="let v of vehicles" [value]="v._id">{{ v.brand }} {{ v.model }} ({{ v.plateNumber }})</option>
          </select></div>
        <div class="form-group"><label>Email du client *</label><input [(ngModel)]="clientEmail" placeholder="client@email.com"></div>
        <div class="form-group"><label>Montant total (TND) *</label><input type="number" [(ngModel)]="form.montantTotal"></div>
        <div class="form-group"><label>Avance (TND)</label><input type="number" [(ngModel)]="form.avance"></div>
        <div class="form-group"><label>Mensualité (TND) *</label><input type="number" [(ngModel)]="form.mensualite"></div>
        <div class="form-group"><label>Début *</label><input type="date" [(ngModel)]="form.dateDebut"></div>
        <div class="form-group"><label>Fin *</label><input type="date" [(ngModel)]="form.dateFin"></div>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" (click)="creating=false">Annuler</button>
        <button class="btn btn-gold" (click)="create()" [disabled]="saving"><i class="fas fa-save"></i> Créer le contrat</button>
      </div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun contrat de leasing" emptyIcon="fa-file-signature"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Véhicule</th><th>Période</th><th>Mensualité</th><th>Payé / Total</th><th>Restant</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let l of list">
            <td>{{ l.vehicle?.brand }} {{ l.vehicle?.model }}</td>
            <td>{{ l.dateDebut | date:'MM/yy' }} → {{ l.dateFin | date:'MM/yy' }}</td>
            <td>{{ l.mensualite }} TND</td>
            <td>{{ l.montantPaye }} / {{ l.montantTotal }} TND</td>
            <td style="color:var(--gold);font-weight:700">{{ l.montantRestant }} TND</td>
            <td><span [class]="l.statut | badge">{{ l.statut | label }}</span></td>
            <td><button class="btn btn-gold btn-sm" *ngIf="l.statut==='actif' || l.statut==='en_retard'"
              (click)="payTarget = l; payAmount = l.mensualite" title="Ajouter un paiement"><i class="fas fa-plus"></i> Paiement</button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modale paiement -->
    <div class="modal-backdrop" *ngIf="payTarget" (click)="payTarget=undefined">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3><i class="fas fa-coins"></i> Paiement leasing</h3>
        <div class="form-group"><label>Montant (TND)</label><input type="number" [(ngModel)]="payAmount"></div>
        <div class="form-group" style="margin-top:.8rem"><label>Méthode</label>
          <select [(ngModel)]="payMethod">
            <option value="virement">Virement</option><option value="carte">Carte</option><option value="especes">Espèces</option>
          </select></div>
        <div class="form-actions">
          <button class="btn btn-ghost" (click)="payTarget=undefined">Annuler</button>
          <button class="btn btn-gold" (click)="addPaiement()"><i class="fas fa-check"></i> Enregistrer</button>
        </div>
      </div>
    </div>
  </div>
  `
})
export class LeasingComponent implements OnInit {
  private svc = inject(LeasingService);
  private vs = inject(VehicleService);

  list: Leasing[] = []; vehicles: Vehicle[] = [];
  loading = false; error = ''; feedback = ''; formError = '';
  creating = false; saving = false;
  form: any = { vehicle: '', montantTotal: null, avance: 0, mensualite: null, dateDebut: '', dateFin: '' };
  clientEmail = '';
  payTarget?: Leasing; payAmount = 0; payMethod = 'virement';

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

  create() {
    this.formError = '';
    const f = this.form;
    if (!f.vehicle || !f.montantTotal || !f.mensualite || !f.dateDebut || !f.dateFin || !this.clientEmail) {
      this.formError = 'Tous les champs marqués * sont requis'; return;
    }
    this.saving = true;
    // Le backend résout le client par son email (clientEmail)
    this.svc.create({ ...f, clientEmail: this.clientEmail }).subscribe({
      next: () => { this.saving = false; this.creating = false; this.feedback = 'Contrat créé !'; this.load(); },
      error: (err) => { this.formError = err.error?.message || "Erreur (vérifiez l'email du client)"; this.saving = false; }
    });
  }

  addPaiement() {
    this.svc.addPaiement(this.payTarget!._id!, { montant: this.payAmount, methode: this.payMethod }).subscribe({
      next: () => { this.payTarget = undefined; this.feedback = 'Paiement enregistré'; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
