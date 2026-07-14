import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../core/services/api.services';
import { User } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= GESTION DES UTILISATEURS (admin) =================
@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-users"></i> Utilisateurs</h1></div>

    <div class="tabs">
      <button [class.active]="role===''" (click)="role=''; load()">Tous</button>
      <button [class.active]="role==='client'" (click)="role='client'; load()">Clients</button>
      <button [class.active]="role==='agency'" (click)="role='agency'; load()">Agences</button>
    </div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucun utilisateur" emptyIcon="fa-users"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Inscrit le</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let u of list">
            <td><strong>{{ name(u) }}</strong></td>
            <td>{{ u.email }}</td>
            <td><span class="badge" [ngClass]="u.role==='agency' ? 'gold' : 'blue'">{{ u.role | label }}</span></td>
            <td><span [class]="u.status | badge">{{ u.status | label }}</span></td>
            <td>{{ u.createdAt | date:'dd/MM/yyyy' }}</td>
            <td>
              <div style="display:flex;gap:.35rem">
                <button class="btn btn-ghost btn-sm" *ngIf="u.status==='active'" (click)="setStatus(u,'suspended')" title="Suspendre">
                  <i class="fas fa-ban"></i></button>
                <button class="btn btn-gold btn-sm" *ngIf="u.status==='suspended'" (click)="setStatus(u,'active')" title="Réactiver">
                  <i class="fas fa-check"></i></button>
                <button class="btn btn-danger btn-sm" (click)="remove(u)" title="Supprimer">
                  <i class="fas fa-trash"></i></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `
})
export class UtilisateursComponent implements OnInit {
  private svc = inject(AdminService);
  list: User[] = []; loading = false; error = ''; feedback = ''; role = '';

  ngOnInit() { this.load(); }
  load() {
    this.loading = true; this.error = '';
    this.svc.users(this.role || undefined).subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  name(u: User) { return u.agencyName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || '—'; }
  setStatus(u: User, status: string) {
    this.svc.setUserStatus(u._id, status).subscribe({
      next: () => { this.feedback = 'Statut mis à jour'; setTimeout(() => (this.feedback = ''), 3000); this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
  remove(u: User) {
    if (!confirm(`Supprimer définitivement ${this.name(u)} (${u.email}) ?`)) return;
    this.svc.deleteUser(u._id).subscribe({
      next: () => { this.feedback = 'Utilisateur supprimé'; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }
}
