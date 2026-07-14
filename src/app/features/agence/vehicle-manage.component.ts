import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  VehicleService, MaintenanceService, DocumentService, TarifService, ChargeService, IncidentService
} from '../../core/services/api.services';
import { Vehicle, Maintenance, VehicleDoc, Tarif, Charge, Incident } from '../../core/models';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= GESTION VEHICULE (onglets) =================
// Maintenance / Documents / Tarifs / Charges / Incidents — tout au même endroit
@Component({
  selector: 'app-vehicle-manage',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-tools"></i> {{ v?.brand }} {{ v?.model }} <small style="color:var(--muted);font-size:.9rem">{{ v?.plateNumber }}</small></h1>
      <a routerLink="/agence/vehicules" class="btn btn-ghost btn-sm"><i class="fas fa-arrow-left"></i> Mes véhicules</a>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-triangle"></i> {{ error }}</div>

    <!-- Coût total d'exploitation : documents + maintenance + charges -->
    <div class="stats-grid" *ngIf="couts">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-file-alt"></i></div>
        <div><h3>Documents ({{ couts.documents.nombre }})</h3><p class="stat-number">{{ couts.documents.total }} <small style="font-size:.7rem">TND</small></p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-wrench"></i></div>
        <div><h3>Maintenance ({{ couts.maintenance.nombre }})</h3><p class="stat-number">{{ couts.maintenance.total }} <small style="font-size:.7rem">TND</small></p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-receipt"></i></div>
        <div><h3>Charges ({{ couts.charges.nombre }})</h3><p class="stat-number">{{ couts.charges.total }} <small style="font-size:.7rem">TND</small></p></div></div>
      <div class="stat-card" style="border:1px solid var(--gold)"><div class="stat-icon"><i class="fas fa-calculator"></i></div>
        <div><h3>Coût total véhicule</h3><p class="stat-number" style="color:var(--gold)">{{ couts.totalGeneral }} <small style="font-size:.7rem">TND</small></p></div></div>
    </div>

    <div class="tabs">
      <button [class.active]="tab==='maintenance'" (click)="tab='maintenance'"><i class="fas fa-wrench"></i> Maintenance</button>
      <button [class.active]="tab==='documents'" (click)="tab='documents'"><i class="fas fa-file-alt"></i> Documents</button>
      <button [class.active]="tab==='tarifs'" (click)="tab='tarifs'"><i class="fas fa-coins"></i> Tarifs</button>
      <button [class.active]="tab==='charges'" (click)="tab='charges'"><i class="fas fa-receipt"></i> Charges</button>
      <button [class.active]="tab==='incidents'" (click)="tab='incidents'"><i class="fas fa-exclamation-triangle"></i> Incidents</button>
    </div>

    <!-- ===== MAINTENANCE ===== -->
    <div *ngIf="tab==='maintenance'">
      <div class="card" style="margin-bottom:1.2rem">
        <h3 style="margin-bottom:1rem">Ajouter / planifier un entretien</h3>
        <div class="form-grid">
          <div class="form-group"><label>Type *</label><input [(ngModel)]="m.type" placeholder="Vidange, freins..."></div>
          <div class="form-group"><label>Coût (TND)</label><input type="number" [(ngModel)]="m.cost"></div>
          <div class="form-group"><label>Kilométrage</label><input type="number" [(ngModel)]="m.mileage"></div>
          <div class="form-group"><label>Prochain entretien (date)</label><input type="date" [(ngModel)]="m.prochaineMaintenance"></div>
          <div class="form-group"><label>Prochain entretien (km)</label><input type="number" [(ngModel)]="m.prochainKilometrage"></div>
          <div class="form-group full"><label>Description</label><input [(ngModel)]="m.description"></div>
        </div>
        <div class="form-actions">
          <button class="btn btn-ghost" (click)="addMaintenance(true)"><i class="fas fa-clock"></i> Planifier</button>
          <button class="btn btn-gold" (click)="addMaintenance(false)"><i class="fas fa-check"></i> Enregistrer (effectué)</button>
        </div>
      </div>
      <div class="table-container" *ngIf="maintenances.length > 0">
        <table class="table">
          <thead><tr><th>Type</th><th>Date</th><th>Km</th><th>Coût</th><th>Prochain</th><th>Statut</th><th></th></tr></thead>
          <tbody><tr *ngFor="let x of maintenances">
            <td>{{ x.type }}<br><small style="color:var(--muted)">{{ x.description }}</small></td>
            <td>{{ x.date | date:'dd/MM/yy' }}</td><td>{{ x.mileage | number }}</td>
            <td>{{ x.cost || 0 }} TND</td>
            <td><small>{{ x.prochaineMaintenance ? (x.prochaineMaintenance | date:'dd/MM/yy') : '' }} {{ x.prochainKilometrage ? '· ' + x.prochainKilometrage + ' km' : '' }}</small></td>
            <td><span [class]="x.statut | badge">{{ x.statut | label }}</span></td>
            <td><button class="btn btn-gold btn-sm" *ngIf="x.statut==='planifie' || x.statut==='en_cours'"
              (click)="effectuee(x)" title="Marquer effectué"><i class="fas fa-check"></i></button></td>
          </tr></tbody>
        </table>
      </div>
      <p class="state-message" *ngIf="maintenances.length===0">Aucun entretien enregistré</p>
    </div>

    <!-- ===== DOCUMENTS ===== -->
    <div *ngIf="tab==='documents'">
      <div class="card" style="margin-bottom:1.2rem">
        <h3 style="margin-bottom:1rem">Ajouter un document</h3>
        <div class="form-grid">
          <div class="form-group"><label>Type *</label>
            <select [(ngModel)]="d.type">
              <option value="assurance">Assurance</option><option value="visite technique">Visite technique</option>
              <option value="vignette">Vignette</option><option value="carte grise">Carte grise</option>
            </select></div>
          <div class="form-group"><label>Date d'expiration *</label><input type="date" [(ngModel)]="d.expiryDate"></div>
          <div class="form-group"><label>Coût (TND)</label><input type="number" [(ngModel)]="d.montant"></div>
        </div>
        <div class="form-actions"><button class="btn btn-gold" (click)="addDocument()"><i class="fas fa-plus"></i> Ajouter</button></div>
      </div>
      <div class="table-container" *ngIf="documents.length > 0">
        <table class="table">
          <thead><tr><th>Type</th><th>Expiration</th><th>Statut</th><th></th></tr></thead>
          <tbody><tr *ngFor="let x of documents">
            <td>{{ x.type }}</td>
            <td>{{ x.expiryDate | date:'dd/MM/yyyy' }}</td>
            <td><span [class]="x.status | badge">{{ x.status | label }}</span></td>
            <td><button class="btn btn-danger btn-sm" (click)="removeDoc(x)"><i class="fas fa-trash"></i></button></td>
          </tr></tbody>
        </table>
      </div>
      <p class="state-message" *ngIf="documents.length===0">Aucun document — pensez à l'assurance et la visite technique !</p>
    </div>

    <!-- ===== TARIFS ===== -->
    <div *ngIf="tab==='tarifs'" class="card">
      <h3 style="margin-bottom:.4rem">Tarification avancée</h3>
      <p style="color:var(--muted);font-size:.82rem;margin-bottom:1.1rem">Le meilleur tarif (mois > semaine > jour) est appliqué automatiquement aux réservations.</p>
      <div class="form-grid">
        <div class="form-group"><label>Prix / jour (TND) *</label><input type="number" [(ngModel)]="t.prixParJour"></div>
        <div class="form-group"><label>Prix / semaine</label><input type="number" [(ngModel)]="t.prixParSemaine"></div>
        <div class="form-group"><label>Prix / mois</label><input type="number" [(ngModel)]="t.prixParMois"></div>
        <div class="form-group"><label>Caution</label><input type="number" [(ngModel)]="t.caution"></div>
        <div class="form-group"><label>Frais livraison</label><input type="number" [(ngModel)]="t.fraisLivraison"></div>
        <div class="form-group"><label>Frais retard / jour</label><input type="number" [(ngModel)]="t.fraisRetard"></div>
      </div>
      <div class="form-actions"><button class="btn btn-gold" (click)="saveTarif()"><i class="fas fa-save"></i> Enregistrer les tarifs</button></div>
    </div>

    <!-- ===== CHARGES ===== -->
    <div *ngIf="tab==='charges'">
      <div class="stats-grid" *ngIf="coutAnnuel">
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-receipt"></i></div>
          <div><h3>Coût annuel (12 mois)</h3><p class="stat-number">{{ coutAnnuel.total }} <small style="font-size:.72rem">TND</small></p></div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fas fa-list"></i></div>
          <div><h3>Nombre de charges</h3><p class="stat-number">{{ coutAnnuel.nombre }}</p></div></div>
      </div>
      <div class="card" style="margin-bottom:1.2rem">
        <h3 style="margin-bottom:1rem">Ajouter une charge</h3>
        <div class="form-grid">
          <div class="form-group"><label>Type *</label><input [(ngModel)]="c.type" placeholder="Assurance, lavage..."></div>
          <div class="form-group"><label>Montant (TND) *</label><input type="number" [(ngModel)]="c.montant"></div>
          <div class="form-group"><label>Date d'expiration</label><input type="date" [(ngModel)]="c.dateExpiration"></div>
          <div class="form-group full"><label>Description</label><input [(ngModel)]="c.description"></div>
        </div>
        <div class="form-actions"><button class="btn btn-gold" (click)="addCharge()"><i class="fas fa-plus"></i> Ajouter</button></div>
      </div>
      <div class="table-container" *ngIf="charges.length > 0">
        <table class="table">
          <thead><tr><th>Type</th><th>Montant</th><th>Payée le</th><th>Statut</th></tr></thead>
          <tbody><tr *ngFor="let x of charges">
            <td>{{ x.type }}<br><small style="color:var(--muted)">{{ x.description }}</small></td>
            <td style="color:var(--gold);font-weight:700">{{ x.montant }} TND</td>
            <td>{{ x.datePaiement | date:'dd/MM/yy' }}</td>
            <td><span [class]="x.statut | badge">{{ x.statut | label }}</span></td>
          </tr></tbody>
        </table>
      </div>
      <p class="state-message" *ngIf="charges.length===0">Aucune charge enregistrée</p>
    </div>

    <!-- ===== INCIDENTS ===== -->
    <div *ngIf="tab==='incidents'">
      <div class="card" style="margin-bottom:1.2rem">
        <h3 style="margin-bottom:1rem">Déclarer un incident</h3>
        <div class="form-grid">
          <div class="form-group"><label>Gravité</label>
            <select [(ngModel)]="i.severity">
              <option value="low">Faible</option><option value="medium">Moyen</option><option value="high">Élevé</option>
            </select></div>
          <div class="form-group full"><label>Description *</label><input [(ngModel)]="i.description"></div>
        </div>
        <div class="form-actions"><button class="btn btn-gold" (click)="addIncident()"><i class="fas fa-plus"></i> Déclarer</button></div>
      </div>
      <div class="table-container" *ngIf="incidents.length > 0">
        <table class="table">
          <thead><tr><th>Description</th><th>Date</th><th>Gravité</th><th>Statut</th><th></th></tr></thead>
          <tbody><tr *ngFor="let x of incidents">
            <td>{{ x.description }}</td><td>{{ x.date | date:'dd/MM/yy' }}</td>
            <td><span [class]="x.severity | badge">{{ x.severity | label }}</span></td>
            <td><span [class]="x.status | badge">{{ x.status | label }}</span></td>
            <td><button class="btn btn-gold btn-sm" *ngIf="x.status==='open'" (click)="resolve(x)" title="Marquer résolu"><i class="fas fa-check"></i></button></td>
          </tr></tbody>
        </table>
      </div>
      <p class="state-message" *ngIf="incidents.length===0">Aucun incident 👍</p>
    </div>
  </div>
  `
})
export class VehicleManageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private vs = inject(VehicleService);
  private maintenanceSvc = inject(MaintenanceService);
  private docSvc = inject(DocumentService);
  private tarifSvc = inject(TarifService);
  private chargeSvc = inject(ChargeService);
  private incidentSvc = inject(IncidentService);

  id = ''; v?: Vehicle; tab = 'maintenance';
  feedback = ''; error = '';

  maintenances: Maintenance[] = []; documents: VehicleDoc[] = [];
  charges: Charge[] = []; incidents: Incident[] = [];
  coutAnnuel?: { total: number; nombre: number };

  m: any = { type: '', description: '', cost: null, mileage: null, prochaineMaintenance: '', prochainKilometrage: null };
  d: any = { type: 'assurance', expiryDate: '', montant: null };
  couts: any;
  t: any = { prixParJour: 0, prixParSemaine: null, prixParMois: null, caution: 0, fraisLivraison: 0, fraisRetard: 0 };
  c: any = { type: '', montant: null, description: '', dateExpiration: '' };
  i: any = { description: '', severity: 'low' };

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.vs.get(this.id).subscribe({ next: (v) => { this.v = v; this.t.prixParJour = v.pricePerDay; }, error: () => {} });
    this.loadAll();
  }

  loadAll() {
    this.vs.couts(this.id).subscribe({ next: (c) => (this.couts = c), error: () => {} });
    this.maintenanceSvc.byVehicle(this.id).subscribe({ next: (l) => (this.maintenances = l), error: () => {} });
    this.docSvc.byVehicle(this.id).subscribe({ next: (l) => (this.documents = l), error: () => {} });
    this.chargeSvc.byVehicle(this.id).subscribe({ next: (l) => (this.charges = l), error: () => {} });
    this.chargeSvc.coutAnnuel(this.id).subscribe({ next: (r) => (this.coutAnnuel = r), error: () => {} });
    this.incidentSvc.byVehicle(this.id).subscribe({ next: (l) => (this.incidents = l), error: () => {} });
    this.tarifSvc.byVehicle(this.id).subscribe({ next: (t) => (this.t = { ...t }), error: () => {} });
  }

  private ok(msg: string) { this.feedback = msg; this.error = ''; setTimeout(() => (this.feedback = ''), 3500); this.loadAll(); }
  private ko(err: any) { this.error = err.error?.message || 'Erreur'; this.feedback = ''; }

  addMaintenance(planifier: boolean) {
    if (!this.m.type) { this.ko({ error: { message: "Le type d'entretien est requis" } }); return; }
    const data = { ...this.m, vehicle: this.id };
    const req = planifier ? this.maintenanceSvc.planifier(data) : this.maintenanceSvc.add(data);
    req.subscribe({ next: () => { this.m = { type: '', description: '' }; this.ok(planifier ? 'Entretien planifié' : 'Entretien enregistré'); }, error: (e) => this.ko(e) });
  }
  effectuee(x: Maintenance) {
    this.maintenanceSvc.effectuee(x._id!).subscribe({ next: () => this.ok('Entretien marqué effectué'), error: (e) => this.ko(e) });
  }
  addDocument() {
    if (!this.d.expiryDate) { this.ko({ error: { message: "La date d'expiration est requise" } }); return; }
    this.docSvc.add({ ...this.d, vehicle: this.id }).subscribe({ next: () => { this.d = { type: 'assurance', expiryDate: '', montant: null }; this.ok('Document ajouté'); }, error: (e) => this.ko(e) });
  }
  removeDoc(x: VehicleDoc) {
    if (!confirm('Supprimer ce document ?')) return;
    this.docSvc.remove(x._id!).subscribe({ next: () => this.ok('Document supprimé'), error: (e) => this.ko(e) });
  }
  saveTarif() {
    if (!this.t.prixParJour) { this.ko({ error: { message: 'Le prix par jour est requis' } }); return; }
    this.tarifSvc.upsert({ ...this.t, vehicle: this.id }).subscribe({ next: () => this.ok('Tarifs enregistrés'), error: (e) => this.ko(e) });
  }
  addCharge() {
    if (!this.c.type || !this.c.montant) { this.ko({ error: { message: 'Type et montant requis' } }); return; }
    this.chargeSvc.add({ ...this.c, vehicle: this.id }).subscribe({ next: () => { this.c = { type: '', montant: null }; this.ok('Charge ajoutée'); }, error: (e) => this.ko(e) });
  }
  addIncident() {
    if (!this.i.description) { this.ko({ error: { message: 'La description est requise' } }); return; }
    this.incidentSvc.create({ ...this.i, vehicle: this.id }).subscribe({ next: () => { this.i = { description: '', severity: 'low' }; this.ok('Incident déclaré'); }, error: (e) => this.ko(e) });
  }
  resolve(x: Incident) {
    this.incidentSvc.setStatus(x._id!, 'resolved').subscribe({ next: () => this.ok('Incident résolu'), error: (e) => this.ko(e) });
  }
}
