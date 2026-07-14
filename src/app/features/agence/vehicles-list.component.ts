import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { VehicleService } from '../../core/services/api.services';
import { Vehicle } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

@Component({
  selector: 'app-vehicles-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-car"></i> Mes véhicules</h1>
      <a routerLink="/agence/vehicules/add" class="btn btn-gold btn-sm"><i class="fas fa-plus"></i> Ajouter un véhicule</a>
    </div>

    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-car"></i></div>
        <div><h3>Total</h3><p class="stat-number">{{ list.length }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-check-circle"></i></div>
        <div><h3>Disponibles</h3><p class="stat-number">{{ countBy('available') }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-key"></i></div>
        <div><h3>Loués</h3><p class="stat-number">{{ countBy('rented') }}</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i class="fas fa-wrench"></i></div>
        <div><h3>Maintenance</h3><p class="stat-number">{{ countBy('maintenance') }}</p></div></div>
    </div>

    <div class="card" style="margin-bottom:1.2rem;padding:1rem">
      <input [(ngModel)]="q" placeholder="🔍 Rechercher (marque, modèle, immatriculation)..."
        style="width:100%;background:var(--bg-dark);border:1px solid var(--border);border-radius:.6rem;color:var(--text);padding:.65rem 1rem;outline:none;font-family:inherit">
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="filtered.length===0"
      emptyText="Aucun véhicule — ajoutez le premier !" emptyIcon="fa-car"></app-state>

    <div class="table-container" *ngIf="!loading && filtered.length > 0">
      <table class="table">
        <thead><tr><th>Véhicule</th><th>Immatriculation</th><th>Prix/jour</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let v of filtered">
            <td style="display:flex;align-items:center;gap:.8rem">
              <img class="vehicle-thumb" [src]="vs.photo(v.photos?.[0])">
              <div><strong>{{ v.brand }} {{ v.model }}</strong><br>
                <small style="color:var(--muted)">{{ v.year }} · {{ v.fuelType | label }} · {{ v.seats }} pl.</small></div>
            </td>
            <td>{{ v.plateNumber }}</td>
            <td style="color:var(--gold);font-weight:700">{{ v.pricePerDay }} TND</td>
            <td><span [class]="v.status | badge">{{ v.status | label }}</span></td>
            <td>
              <div style="display:flex;gap:.35rem;flex-wrap:wrap">
                <a class="btn btn-gold btn-sm" [routerLink]="['/agence/vehicules', v._id, 'gestion']" title="Gestion (maintenance, docs, tarifs...)"><i class="fas fa-tools"></i></a>
                <a class="btn btn-ghost btn-sm" [routerLink]="['/agence/vehicules/edit', v._id]" title="Modifier"><i class="fas fa-edit"></i></a>
                <button class="btn btn-danger btn-sm" (click)="remove(v)" title="Supprimer"><i class="fas fa-trash"></i></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class VehiclesListComponent implements OnInit {
  vs = inject(VehicleService);
  list: Vehicle[] = []; loading = false; error = ''; q = '';

  ngOnInit() { this.load(); }
  load() {
    this.loading = true; this.error = '';
    this.vs.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }
  get filtered() {
    const q = this.q.toLowerCase();
    return this.list.filter((v) => `${v.brand} ${v.model} ${v.plateNumber}`.toLowerCase().includes(q));
  }
  countBy(s: string) { return this.list.filter((v) => v.status === s).length; }
  remove(v: Vehicle) {
    if (!confirm(`Supprimer ${v.brand} ${v.model} ?`)) return;
    this.vs.remove(v._id!).subscribe({
      next: () => this.load(),
      error: (err) => alert(err.error?.message || 'Erreur suppression')
    });
  }
}
