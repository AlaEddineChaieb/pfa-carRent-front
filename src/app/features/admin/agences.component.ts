import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService, VehicleService } from '../../core/services/api.services';
import { User } from '../../core/models';
import { StateComponent } from '../../shared/state.component';

// ================= VALIDATION DES AGENCES (admin) =================
@Component({
  selector: 'app-agences',
  standalone: true,
  imports: [CommonModule, StateComponent],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-building"></i> Agences en attente de validation</h1></div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucune agence en attente — tout est traité !" emptyIcon="fa-check-circle"></app-state>

    <div class="agences" *ngIf="!loading">
      <div class="card ag" *ngFor="let a of list">
        <img [src]="vs.photo(a.logo)" alt="logo">
        <div class="ag-info">
          <h3>{{ a.agencyName }}</h3>
          <p><i class="fas fa-user"></i> {{ a.ownerName }}</p>
          <p><i class="fas fa-envelope"></i> {{ a.email }}</p>
          <p *ngIf="a.phone"><i class="fas fa-phone"></i> {{ a.phone }}</p>
          <p *ngIf="a.registrationNumber"><i class="fas fa-id-card"></i> Matricule : {{ a.registrationNumber }}</p>
          <p *ngIf="a.address"><i class="fas fa-map-marker-alt"></i> {{ a.address }}</p>
          <small style="color:var(--muted)">Demande du {{ a.createdAt | date:'dd/MM/yyyy' }}</small>
        </div>
        <div class="ag-actions">
          <button class="btn btn-gold" (click)="validate(a)"><i class="fas fa-check"></i> Valider</button>
          <button class="btn btn-danger" (click)="reject(a)"><i class="fas fa-times"></i> Rejeter</button>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .agences { display:flex; flex-direction:column; gap:1rem; }
    .ag { display:flex; gap:1.3rem; align-items:center; flex-wrap:wrap; }
    .ag img { width:76px; height:76px; border-radius:.8rem; object-fit:cover; border:2px solid var(--gold); }
    .ag-info { flex:1; min-width:220px; }
    .ag-info p { font-size:.84rem; color:var(--muted); margin-top:.25rem; }
    .ag-info i { color:var(--gold); width:18px; }
    .ag-actions { display:flex; gap:.7rem; }
  `]
})
export class AgencesComponent implements OnInit {
  private svc = inject(AdminService);
  vs = inject(VehicleService);
  list: User[] = []; loading = false; error = ''; feedback = '';

  ngOnInit() { this.load(); }
  load() {
    this.loading = true;
    this.svc.pendingAgencies().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  validate(a: User) {
    this.svc.validateAgency(a._id).subscribe({
      next: () => { this.feedback = `${a.agencyName} validée — l'agence peut maintenant se connecter.`; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
  reject(a: User) {
    if (!confirm(`Rejeter la demande de ${a.agencyName} ?`)) return;
    this.svc.rejectAgency(a._id).subscribe({
      next: () => { this.feedback = `Demande de ${a.agencyName} rejetée.`; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
