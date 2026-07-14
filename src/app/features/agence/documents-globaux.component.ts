import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DocumentService, VehicleService } from '../../core/services/api.services';
import { VehicleDoc, Vehicle } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= DOCUMENTS — VUE GLOBALE FLOTTE =================
// Assurance, vignette, visite technique, carte grise — avec alertes d'expiration.
// Un cron backend vérifie chaque jour à 08:00 et notifie l'agence (base + temps réel)
// quand un document expire ou expire dans moins de 30 jours.
@Component({
  selector: 'app-documents-globaux',
  standalone: true,
  imports: [CommonModule, FormsModule, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-file-alt"></i> Documents de la flotte</h1>
      <button class="btn btn-gold btn-sm" (click)="creating = !creating"><i class="fas fa-plus"></i> Nouveau document</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="formError"><i class="fas fa-exclamation-triangle"></i> {{ formError }}</div>

    <!-- Alertes d'expiration -->
    <div class="alert error" *ngIf="expired.length > 0">
      <i class="fas fa-exclamation-circle"></i>
      <strong>{{ expired.length }} document(s) expiré(s) !</strong>&nbsp;Renouvelez-les au plus vite.
    </div>
    <div class="alert info" *ngIf="expiringSoon.length > 0">
      <i class="fas fa-clock"></i>
      {{ expiringSoon.length }} document(s) expirent dans moins de 30 jours — vous recevrez aussi une notification automatique.
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-file-alt"></i></div>
        <div><h3>Total documents</h3><p class="stat-number">{{ list.length }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-coins"></i></div>
        <div><h3>Coût total docs</h3><p class="stat-number">{{ totalMontant }} <small style="font-size:.72rem">TND</small></p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-check-circle"></i></div>
        <div><h3>Valides</h3><p class="stat-number">{{ valides }}</p></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(245,158,11,.12);color:var(--warning)"><i class="fas fa-hourglass-half"></i></div>
        <div><h3>Expirent bientôt</h3><p class="stat-number">{{ expiringSoon.length }}</p></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.12);color:var(--error)"><i class="fas fa-times-circle"></i></div>
        <div><h3>Expirés</h3><p class="stat-number">{{ expired.length }}</p></div></div>
    </div>

    <!-- Formulaire -->
    <div class="card" *ngIf="creating" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:1rem">Ajouter un document</h3>
      <div class="form-grid">
        <div class="form-group"><label>Véhicule *</label>
          <select [(ngModel)]="form.vehicle">
            <option value="">— Choisir —</option>
            <option *ngFor="let v of vehicles" [value]="v._id">{{ v.brand }} {{ v.model }} ({{ v.plateNumber }})</option>
          </select></div>
        <div class="form-group"><label>Type *</label>
          <select [(ngModel)]="form.type">
            <option value="assurance">Assurance</option>
            <option value="vignette">Vignette</option>
            <option value="visite technique">Visite technique</option>
            <option value="carte grise">Carte grise</option>
          </select></div>
        <div class="form-group"><label>Date d'expiration *</label><input type="date" [(ngModel)]="form.expiryDate"></div>
        <div class="form-group"><label>Coût du document (TND)</label><input type="number" [(ngModel)]="form.montant" placeholder="800"></div>
        <div class="form-group full"><label>Scan / photo du document</label>
          <input type="file" accept="image/*" (change)="onFile($event)">
          <small style="color:var(--muted)" *ngIf="docFile">{{ docFile.name }}</small></div>
      </div>
      <div class="form-actions">
        <button class="btn btn-ghost" (click)="creating=false">Annuler</button>
        <button class="btn btn-gold" (click)="save()"><i class="fas fa-save"></i> Ajouter</button>
      </div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun document — ajoutez l'assurance et la visite technique de vos véhicules" emptyIcon="fa-file-alt"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Véhicule</th><th>Document</th><th>Coût</th><th>Expiration</th><th>Échéance</th><th>Statut</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let x of list">
            <td><strong>{{ x.vehicle?.brand }} {{ x.vehicle?.model }}</strong><br>
              <small style="color:var(--muted)">{{ x.vehicle?.plateNumber }}</small></td>
            <td style="text-transform:capitalize">{{ x.type }}</td>
            <td style="color:var(--gold);font-weight:700">{{ x.montant ? x.montant + ' TND' : '—' }}</td>
            <td>{{ x.expiryDate | date:'dd/MM/yyyy' }}</td>
            <td>
              <span [style.color]="days(x) < 0 ? 'var(--error)' : days(x) <= 30 ? 'var(--warning)' : 'var(--muted)'" style="font-size:.83rem">
                <i class="fas" [ngClass]="days(x) < 0 ? 'fa-times-circle' : 'fa-clock'"></i>
                {{ days(x) < 0 ? 'Expiré depuis ' + (-days(x)) + ' j' : 'Dans ' + days(x) + ' jour(s)' }}
              </span>
            </td>
            <td><span [class]="x.status | badge">{{ x.status | label }}</span></td>
            <td><button class="btn btn-danger btn-sm" (click)="remove(x)" title="Supprimer"><i class="fas fa-trash"></i></button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class DocumentsGlobauxComponent implements OnInit {
  private svc = inject(DocumentService);
  private vs = inject(VehicleService);

  list: any[] = []; vehicles: Vehicle[] = [];
  loading = false; error = ''; feedback = ''; formError = '';
  creating = false;
  form: any = { vehicle: '', type: 'assurance', expiryDate: '', montant: null };
  docFile?: File;

  onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    const f = input.files?.[0];
    if (f && f.size > 5 * 1024 * 1024) { this.formError = `"${f.name}" dépasse 5 MB`; input.value = ''; return; }
    this.docFile = f;
  }
  get totalMontant() { return this.list.reduce((s, x) => s + (x.montant || 0), 0); }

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

  days(x: VehicleDoc) {
    return Math.ceil((+new Date(x.expiryDate!) - Date.now()) / 86400000);
  }
  get expired() { return this.list.filter((x) => this.days(x) < 0 || x.status === 'expired'); }
  get expiringSoon() { return this.list.filter((x) => this.days(x) >= 0 && this.days(x) <= 30 && x.status !== 'expired'); }
  get valides() { return this.list.filter((x) => this.days(x) > 30 && x.status === 'valid').length; }

  save() {
    this.formError = '';
    if (!this.form.vehicle || !this.form.expiryDate) { this.formError = "Véhicule et date d'expiration requis"; return; }
    const fd = new FormData();
    Object.keys(this.form).forEach((k) => { if (this.form[k]) fd.append(k, this.form[k]); });
    if (this.docFile) fd.append('file', this.docFile);
    this.svc.add(fd).subscribe({
      next: () => {
        this.creating = false; this.feedback = 'Document ajouté';
        this.form = { vehicle: '', type: 'assurance', expiryDate: '', montant: null }; this.docFile = undefined;
        setTimeout(() => (this.feedback = ''), 3500); this.load();
      },
      error: (err) => (this.formError = err.error?.message || 'Erreur')
    });
  }
  remove(x: VehicleDoc) {
    if (!confirm('Supprimer ce document ?')) return;
    this.svc.remove(x._id!).subscribe({
      next: () => { this.feedback = 'Document supprimé'; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
