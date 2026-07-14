import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/api.services';
import { Vehicle, GOUVERNORATS } from '../../core/models';
import { LabelPipe } from '../../core/pipes';
import { StateComponent } from '../../shared/state.component';

@Component({
  selector: 'app-vehicles-search',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LabelPipe, StateComponent],
  template: `
  <div class="page" style="max-width:1180px;margin:0 auto;">
    <div class="page-header">
      <h1><i class="fas fa-car"></i> Nos véhicules</h1>
      <span class="badge gold" *ngIf="!loading">{{ vehicles.length }} résultat(s)</span>
    </div>

    <!-- Filtres (query params backend) -->
    <div class="card filters">
      <div class="form-grid">
        <div class="form-group"><label><i class="fas fa-calendar" style="color:var(--gold)"></i> Date début</label>
          <input type="date" [(ngModel)]="f.startDate" [min]="today"></div>
        <div class="form-group"><label><i class="fas fa-calendar" style="color:var(--gold)"></i> Date fin</label>
          <input type="date" [(ngModel)]="f.endDate" [min]="f.startDate || today"></div>
        <div class="form-group"><label><i class="fas fa-map-marker-alt" style="color:var(--gold)"></i> Gouvernorat</label>
          <select [(ngModel)]="f.gouvernorat">
            <option value="">Tous</option>
            <option *ngFor="let g of gouvernorats" [value]="g">{{ g }}</option>
          </select></div>
        <div class="form-group"><label><i class="fas fa-city" style="color:var(--gold)"></i> Ville</label>
          <input [(ngModel)]="f.ville" placeholder="Jemmel, La Marsa..."></div>
        <div class="form-group"><label>Marque</label><input [(ngModel)]="f.brand" placeholder="Toyota..."></div>
        <div class="form-group"><label>Catégorie</label>
          <select [(ngModel)]="f.category">
            <option value="">Toutes</option><option value="citadine">Citadine</option>
            <option value="berline">Berline</option><option value="suv">SUV</option>
            <option value="utilitaire">Utilitaire</option><option value="luxe">Luxe</option>
          </select>
        </div>
        <div class="form-group"><label>Carburant</label>
          <select [(ngModel)]="f.fuelType">
            <option value="">Tous</option><option value="essence">Essence</option>
            <option value="diesel">Diesel</option><option value="hybride">Hybride</option>
            <option value="electrique">Électrique</option>
          </select>
        </div>
        <div class="form-group"><label>Transmission</label>
          <select [(ngModel)]="f.transmission">
            <option value="">Toutes</option><option value="manuelle">Manuelle</option>
            <option value="automatique">Automatique</option>
          </select>
        </div>
        <div class="form-group"><label>Prix min (TND)</label><input type="number" [(ngModel)]="f.minPrice"></div>
        <div class="form-group"><label>Prix max (TND)</label><input type="number" [(ngModel)]="f.maxPrice"></div>
        <div class="form-group"><label>Places min</label><input type="number" [(ngModel)]="f.seats"></div>
        <div class="form-group" style="justify-content:flex-end">
          <button class="btn btn-gold" (click)="load()"><i class="fas fa-filter"></i> Filtrer</button>
        </div>
      </div>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="vehicles.length===0"
      emptyText="Aucun véhicule ne correspond à ces critères" emptyIcon="fa-car"></app-state>

    <div class="cars-grid" *ngIf="!loading && vehicles.length > 0">
      <div class="car-card" *ngFor="let v of vehicles">
        <img [src]="vs.photo(v.photos?.[0])" [alt]="v.brand">
        <div class="car-body">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3>{{ v.brand }} {{ v.model }} <small style="color:var(--muted)">{{ v.year }}</small></h3>
            <span class="badge gold" *ngIf="v.category">{{ v.category }}</span>
          </div>
          <div class="agency-line" *ngIf="v.agency?.agencyName">
            <img [src]="vs.photo(v.agency.logo)" alt="logo">
            <span>{{ v.agency.agencyName }}</span>
            <span style="color:var(--muted)" *ngIf="v.gouvernorat || v.ville"> · <i class="fas fa-map-marker-alt" style="color:var(--gold)"></i> {{ v.ville || v.gouvernorat }}</span>
          </div>
          <p style="color:var(--muted);font-size:.76rem;margin-top:.3rem" *ngIf="!v.agency?.agencyName && (v.gouvernorat || v.ville)">
            <i class="fas fa-map-marker-alt" style="color:var(--gold)"></i> {{ v.ville }}{{ v.ville && v.gouvernorat ? ', ' : '' }}{{ v.gouvernorat }}</p>
          <div class="car-specs">
            <span><i class="fas fa-gas-pump"></i> {{ v.fuelType | label }}</span>
            <span><i class="fas fa-cogs"></i> {{ v.transmission | label }}</span>
            <span><i class="fas fa-users"></i> {{ v.seats }}</span>
          </div>
          <div class="car-foot">
            <p class="price">{{ v.pricePerDay }} <small>TND/j</small></p>
            <a [routerLink]="['/vehicules', v._id]" [queryParams]="{startDate: f.startDate, endDate: f.endDate}" class="btn btn-gold btn-sm">Détails & réservation</a>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .filters { margin-bottom: 1.5rem; }
    .cars-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:1.4rem; }
    .car-card { background:var(--card); border-radius:1rem; overflow:hidden; transition:.25s; }
    .car-card:hover { transform:translateY(-4px); }
    .car-card img { width:100%; height:165px; object-fit:cover; }
    .car-body { padding:1rem 1.1rem 1.2rem; }
    .car-body h3 { font-size:.98rem; }
    .car-specs { display:flex; gap:.9rem; flex-wrap:wrap; color:var(--muted); font-size:.76rem; margin:.7rem 0 .9rem; }
    .car-specs i { color:var(--gold); margin-right:.25rem; }
    .car-foot { display:flex; justify-content:space-between; align-items:center; }
    .price { color:var(--gold); font-weight:800; }
    .price small { color:var(--muted); font-weight:400; }
    .agency-line { display:flex; align-items:center; gap:.45rem; margin-top:.45rem; font-size:.78rem; color:var(--text); }
    .agency-line img { width:22px; height:22px; border-radius:50%; object-fit:cover; border:1px solid var(--gold); }
  `]
})
export class VehiclesSearchComponent implements OnInit {
  vs = inject(VehicleService);
  private route = inject(ActivatedRoute);
  vehicles: Vehicle[] = [];
  loading = false; error = '';
  gouvernorats = GOUVERNORATS;
  f: any = { startDate: '', endDate: '', gouvernorat: '', ville: '', brand: '', category: '', fuelType: '', transmission: '', minPrice: '', maxPrice: '', seats: '' };
  today = new Date().toISOString().split('T')[0];

  ngOnInit() {
    // Récupérer les filtres passés par la landing
    const qp = this.route.snapshot.queryParams;
    this.f = { ...this.f, ...qp };
    this.load();
  }

  load() {
    this.loading = true; this.error = '';
    const params: any = {};
    Object.keys(this.f).forEach((k) => { if (this.f[k]) params[k] = this.f[k]; });
    this.vs.list(params).subscribe({
      next: (list) => { this.vehicles = list; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
}
