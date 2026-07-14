import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, VehicleService } from '../core/services/api.services';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { GOUVERNORATS } from '../core/models';

// ================= MON PROFIL (partagé client / agence / admin) =================
@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page" style="max-width:860px">
    <div class="page-header"><h1><i class="fas fa-user-circle"></i> Mon profil</h1></div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-triangle"></i> {{ error }}</div>

    <!-- ===== AVATAR + INFOS ===== -->
    <div class="card" style="margin-bottom:1.3rem">
      <div class="avatar-row">
        <img [src]="avatarPreview || vs.photo(isAgency ? u.logo : u.profileImage)" alt="avatar">
        <div>
          <h3>{{ isAgency ? u.agencyName : (u.firstName + ' ' + (u.lastName || '')) }}</h3>
          <p style="color:var(--muted);font-size:.85rem">{{ u.email }} · <span class="badge gold">{{ roleLabel }}</span></p>
          <label class="btn btn-ghost btn-sm" style="margin-top:.6rem;cursor:pointer">
            <i class="fas fa-camera"></i> {{ isAgency ? 'Changer le logo' : 'Changer la photo' }}
            <input type="file" accept="image/*" hidden (change)="onAvatar($event)">
          </label>
        </div>
      </div>
    </div>

    <!-- ===== FORMULAIRE PROFIL ===== -->
    <div class="card" style="margin-bottom:1.3rem">
      <h3 style="margin-bottom:1rem">Informations {{ isAgency ? "de l'agence" : 'personnelles' }}</h3>
      <div class="form-grid">
        <!-- CLIENT -->
        <ng-container *ngIf="!isAgency && !isAdmin">
          <div class="form-group"><label>Prénom</label><input [(ngModel)]="u.firstName"></div>
          <div class="form-group"><label>Nom</label><input [(ngModel)]="u.lastName"></div>
        </ng-container>
        <!-- AGENCE -->
        <ng-container *ngIf="isAgency">
          <div class="form-group"><label>Nom de l'agence</label><input [(ngModel)]="u.agencyName"></div>
          <div class="form-group"><label>Nom du gérant</label><input [(ngModel)]="u.ownerName"></div>
          <div class="form-group"><label>Gouvernorat</label>
            <select [(ngModel)]="u.gouvernorat">
              <option value="">—</option>
              <option *ngFor="let g of gouvernorats" [value]="g">{{ g }}</option>
            </select></div>
          <div class="form-group"><label>Ville</label><input [(ngModel)]="u.ville"></div>
        </ng-container>
        <!-- COMMUN -->
        <div class="form-group"><label>Téléphone</label><input [(ngModel)]="u.phone"></div>
        <div class="form-group"><label>Adresse</label><input [(ngModel)]="u.address"></div>
        <div class="form-group full"><label>Email <small style="color:var(--muted)">(non modifiable)</small></label>
          <input [value]="u.email" disabled style="opacity:.55"></div>
      </div>
      <!-- Documents client -->
      <div class="form-grid" style="margin-top:1rem" *ngIf="!isAgency && !isAdmin">
        <div class="form-group"><label>Permis (photo)</label>
          <input type="file" accept="image/*" (change)="onFile($event,'drivingLicenseImage')">
          <small style="color:var(--muted)" *ngIf="u.drivingLicenseImage && !files['drivingLicenseImage']">Déjà fourni ✓</small></div>
        <div class="form-group"><label>CIN (photo)</label>
          <input type="file" accept="image/*" (change)="onFile($event,'idCardImage')">
          <small style="color:var(--muted)" *ngIf="u.idCardImage && !files['idCardImage']">Déjà fournie ✓</small></div>
      </div>
      <div class="form-actions">
        <button class="btn btn-gold" (click)="save()" [disabled]="saving">
          <i class="fas" [ngClass]="saving ? 'fa-spinner fa-spin' : 'fa-save'"></i> Enregistrer</button>
      </div>
    </div>

    <!-- ===== MOT DE PASSE ===== -->
    <div class="card">
      <h3 style="margin-bottom:1rem"><i class="fas fa-lock" style="color:var(--gold)"></i> Changer le mot de passe</h3>
      <div class="form-grid">
        <div class="form-group"><label>Mot de passe actuel</label><input type="password" [(ngModel)]="pw.current"></div>
        <div class="form-group"><label>Nouveau mot de passe</label><input type="password" [(ngModel)]="pw.next"></div>
        <div class="form-group"><label>Confirmation</label><input type="password" [(ngModel)]="pw.confirm"></div>
      </div>
      <div class="alert error" *ngIf="pwError" style="margin-top:.9rem">{{ pwError }}</div>
      <div class="alert success" *ngIf="pwOk" style="margin-top:.9rem">{{ pwOk }}</div>
      <div class="form-actions">
        <button class="btn btn-gold" (click)="changePassword()" [disabled]="pwSaving">
          <i class="fas" [ngClass]="pwSaving ? 'fa-spinner fa-spin' : 'fa-key'"></i> Modifier le mot de passe</button>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .avatar-row { display:flex; gap:1.3rem; align-items:center; }
    .avatar-row img { width:92px; height:92px; border-radius:50%; object-fit:cover; border:3px solid var(--gold); }
  `]
})
export class ProfilComponent implements OnInit {
  auth = inject(AuthService);
  vs = inject(VehicleService);
  private http = inject(HttpClient);

  gouvernorats = GOUVERNORATS;
  u: any = {};
  files: Record<string, File> = {};
  avatarPreview = '';
  saving = false; feedback = ''; error = '';
  pw = { current: '', next: '', confirm: '' };
  pwSaving = false; pwError = ''; pwOk = '';

  get isAgency() { return this.u.role === 'agency'; }
  get isAdmin() { return this.u.role === 'superadmin' || this.u.role === 'admin'; }
  get roleLabel() { return this.isAgency ? 'Agence' : this.isAdmin ? 'Administrateur' : 'Client'; }

  ngOnInit() {
    // Charger le profil frais depuis le serveur
    this.auth.me().subscribe({
      next: (u) => (this.u = { ...u }),
      error: () => (this.u = { ...(this.auth.user || {}) })
    });
  }

  private checkSize(f: File) {
    if (f.size > 5 * 1024 * 1024) { this.error = `"${f.name}" dépasse 5 MB`; return false; }
    return true;
  }

  onAvatar(event: Event) {
    const input = event.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f || !this.checkSize(f)) return;
    this.error = '';
    const field = this.isAgency ? 'logo' : 'profileImage';
    this.files[field] = f;
    const reader = new FileReader();
    reader.onload = () => (this.avatarPreview = reader.result as string);
    reader.readAsDataURL(f);
  }

  onFile(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f || !this.checkSize(f)) { input.value = ''; return; }
    this.error = '';
    this.files[field] = f;
  }

  save() {
    this.saving = true; this.error = ''; this.feedback = '';
    const fd = new FormData();
    const editable = this.isAgency
      ? ['agencyName', 'ownerName', 'phone', 'address', 'gouvernorat', 'ville']
      : ['firstName', 'lastName', 'phone', 'address'];
    editable.forEach((k) => { if (this.u[k] !== undefined && this.u[k] !== null) fd.append(k, this.u[k]); });
    Object.keys(this.files).forEach((k) => fd.append(k, this.files[k]));

    this.auth.updateMe(fd).subscribe({
      next: (user) => {
        this.saving = false; this.feedback = 'Profil mis à jour !';
        // Rafraîchir la session locale (avatar sidebar, nom...)
        localStorage.setItem('user', JSON.stringify(user));
        this.u = { ...user }; this.files = {};
        setTimeout(() => (this.feedback = ''), 3500);
      },
      error: (err) => { this.error = err.error?.message || 'Erreur de mise à jour'; this.saving = false; }
    });
  }

  changePassword() {
    this.pwError = ''; this.pwOk = '';
    if (!this.pw.current || !this.pw.next) { this.pwError = 'Tous les champs sont requis'; return; }
    if (this.pw.next.length < 6) { this.pwError = 'Le nouveau mot de passe doit faire au moins 6 caractères'; return; }
    if (this.pw.next !== this.pw.confirm) { this.pwError = 'La confirmation ne correspond pas'; return; }
    this.pwSaving = true;
    this.http.put(`${environment.apiUrl}/auth/me/password`, {
      currentPassword: this.pw.current, newPassword: this.pw.next
    }).subscribe({
      next: () => {
        this.pwSaving = false; this.pwOk = 'Mot de passe modifié !';
        this.pw = { current: '', next: '', confirm: '' };
      },
      error: (err) => { this.pwError = err.error?.message || 'Erreur'; this.pwSaving = false; }
    });
  }
}
