import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/api.services';
import { GOUVERNORATS } from '../../core/models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <div class="auth-wrap">
    <div class="card auth-card">
      <h1><i class="fas fa-user-plus"></i> Inscription</h1>

      <!-- Onglets client / agence -->
      <div class="tabs" style="margin-top:1rem">
        <button [class.active]="type==='client'" (click)="type='client'"><i class="fas fa-user"></i> Client</button>
        <button [class.active]="type==='agence'" (click)="type='agence'"><i class="fas fa-building"></i> Agence</button>
      </div>

      <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-triangle"></i> {{ error }}</div>
      <div class="alert success" *ngIf="success"><i class="fas fa-check-circle"></i> {{ success }}</div>

      <!-- ===== FORMULAIRE CLIENT ===== -->
      <form *ngIf="type==='client'" [formGroup]="clientForm" (ngSubmit)="submitClient()">
        <div class="two">
          <div class="form-group"><label>Prénom *</label><input formControlName="firstName">
            <small class="err" *ngIf="inv(clientForm,'firstName')">Requis</small></div>
          <div class="form-group"><label>Nom *</label><input formControlName="lastName">
            <small class="err" *ngIf="inv(clientForm,'lastName')">Requis</small></div>
        </div>
        <div class="form-group"><label>Email *</label><input type="email" formControlName="email">
          <small class="err" *ngIf="inv(clientForm,'email')">Email valide requis</small></div>
        <div class="two">
          <div class="form-group"><label>Mot de passe *</label><input type="password" formControlName="password">
            <small class="err" *ngIf="inv(clientForm,'password')">6 caractères minimum</small></div>
          <div class="form-group"><label>Confirmation *</label><input type="password" formControlName="confirm">
            <small class="err" *ngIf="clientForm.errors?.['mismatch'] && clientForm.get('confirm')?.touched">Ne correspond pas</small></div>
        </div>
        <div class="two">
          <div class="form-group"><label>Téléphone</label><input formControlName="phone"></div>
          <div class="form-group"><label>Adresse</label><input formControlName="address"></div>
        </div>
        <div class="form-group"><label>Photo de profil</label>
          <input type="file" accept="image/*" (change)="onFile($event,'profileImage')"></div>
        <div class="two">
          <div class="form-group"><label>Permis (photo)</label>
            <input type="file" accept="image/*" (change)="onFile($event,'drivingLicenseImage')"></div>
          <div class="form-group"><label>CIN (photo)</label>
            <input type="file" accept="image/*" (change)="onFile($event,'idCardImage')"></div>
        </div>
        <button type="submit" class="btn btn-gold submit" [disabled]="loading">
          <i class="fas" [ngClass]="loading ? 'fa-spinner fa-spin' : 'fa-user-plus'"></i>
          {{ loading ? 'Création...' : 'Créer mon compte client' }}
        </button>
      </form>

      <!-- ===== FORMULAIRE AGENCE ===== -->
      <form *ngIf="type==='agence'" [formGroup]="agenceForm" (ngSubmit)="submitAgence()">
        <div class="two">
          <div class="form-group"><label>Nom de l'agence *</label><input formControlName="agencyName">
            <small class="err" *ngIf="inv(agenceForm,'agencyName')">Requis</small></div>
          <div class="form-group"><label>Nom du gérant *</label><input formControlName="ownerName">
            <small class="err" *ngIf="inv(agenceForm,'ownerName')">Requis</small></div>
        </div>
        <div class="form-group"><label>Email *</label><input type="email" formControlName="email">
          <small class="err" *ngIf="inv(agenceForm,'email')">Email valide requis</small></div>
        <div class="two">
          <div class="form-group"><label>Mot de passe *</label><input type="password" formControlName="password">
            <small class="err" *ngIf="inv(agenceForm,'password')">6 caractères minimum</small></div>
          <div class="form-group"><label>Confirmation *</label><input type="password" formControlName="confirm">
            <small class="err" *ngIf="agenceForm.errors?.['mismatch'] && agenceForm.get('confirm')?.touched">Ne correspond pas</small></div>
        </div>
        <div class="two">
          <div class="form-group"><label>Téléphone</label><input formControlName="phone"></div>
          <div class="form-group"><label>Matricule fiscale *</label><input formControlName="registrationNumber">
            <small class="err" *ngIf="inv(agenceForm,'registrationNumber')">Requis</small></div>
        </div>
        <div class="two">
          <div class="form-group"><label>Gouvernorat *</label>
            <select formControlName="gouvernorat">
              <option value="">— Choisir —</option>
              <option *ngFor="let g of gouvernorats" [value]="g">{{ g }}</option>
            </select>
            <small class="err" *ngIf="inv(agenceForm,'gouvernorat')">Requis</small></div>
          <div class="form-group"><label>Ville *</label><input formControlName="ville" placeholder="Jemmel, Sousse...">
            <small class="err" *ngIf="inv(agenceForm,'ville')">Requis</small></div>
        </div>
        <div class="form-group"><label>Adresse (rue, n°...)</label><input formControlName="address"></div>
        <div class="form-group"><label>Logo de l'agence</label>
          <input type="file" accept="image/*" (change)="onFile($event,'logo')"></div>
        <p class="note"><i class="fas fa-info-circle"></i> Votre compte sera vérifié par un administrateur avant activation.</p>
        <button type="submit" class="btn btn-gold submit" [disabled]="loading">
          <i class="fas" [ngClass]="loading ? 'fa-spinner fa-spin' : 'fa-building'"></i>
          {{ loading ? 'Création...' : 'Créer mon compte agence' }}
        </button>
      </form>

      <p class="foot">Déjà inscrit ? <a routerLink="/auth/login">Connectez-vous</a></p>
    </div>
  </div>
  `,
  styles: [`
    .auth-wrap { min-height:calc(100vh - 140px); display:flex; align-items:center; justify-content:center; padding:2rem;
      background: linear-gradient(rgba(11,17,32,.9), rgba(11,17,32,.96)), url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1600&auto=format') center/cover; }
    .auth-card { width:100%; max-width:560px; }
    h1 { font-size:1.4rem; } h1 i { color:var(--gold); margin-right:.5rem; }
    .two { display:grid; grid-template-columns:1fr 1fr; gap:.9rem; }
    @media (max-width:520px){ .two { grid-template-columns:1fr; } }
    form .form-group { margin-top:.9rem; }
    input[type=file] { padding:.45rem; font-size:.78rem; }
    .submit { width:100%; justify-content:center; margin-top:1.3rem; }
    .note { font-size:.76rem; color:var(--muted); margin-top:.9rem; }
    .note i { color:var(--gold); }
    .foot { text-align:center; font-size:.83rem; color:var(--muted); margin-top:1.2rem; }
  `]
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  gouvernorats = GOUVERNORATS;
  type: 'client' | 'agence' = 'client';
  loading = false; error = ''; success = '';
  files: Record<string, File> = {};

  private match = (g: any) => g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true };

  clientForm = this.fb.group({
    firstName: ['', Validators.required], lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', Validators.required],
    phone: [''], address: ['']
  }, { validators: this.match });

  agenceForm = this.fb.group({
    agencyName: ['', Validators.required], ownerName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', Validators.required],
    phone: [''], address: [''],
    gouvernorat: ['', Validators.required], ville: ['', Validators.required],
    registrationNumber: ['', Validators.required]
  }, { validators: this.match });

  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('type') === 'agence') this.type = 'agence';
  }

  inv(form: any, name: string) {
    const c = form.get(name);
    return c?.touched && c?.invalid;
  }

  onFile(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    // Le backend limite les uploads à 5 MB — on prévient avant l'envoi
    if (file.size > 5 * 1024 * 1024) {
      this.error = `"${file.name}" dépasse 5 MB — choisissez une image plus légère.`;
      input.value = '';
      return;
    }
    this.error = '';
    this.files[field] = file;
  }

  // Extraction d'un message d'erreur lisible quelle que soit la réponse serveur
  private errMsg(err: any, fallback: string) {
    if (err.status === 0) return 'Serveur injoignable — vérifiez que le backend est démarré (port 5000).';
    return err.error?.message || fallback;
  }

  // Le backend attend du multipart/form-data (upload des photos)
  private buildFormData(values: any, fileFields: string[]) {
    const fd = new FormData();
    Object.keys(values).forEach((k) => { if (k !== 'confirm' && values[k]) fd.append(k, values[k]); });
    fileFields.forEach((f) => { if (this.files[f]) fd.append(f, this.files[f]); });
    return fd;
  }

  submitClient() {
    if (this.clientForm.invalid) { this.clientForm.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const fd = this.buildFormData(this.clientForm.value, ['profileImage', 'drivingLicenseImage', 'idCardImage']);
    this.auth.registerClient(fd).subscribe({
      next: () => {
        this.success = 'Compte créé ! Vous pouvez vous connecter.';
        this.loading = false;
        setTimeout(() => this.router.navigate(['/auth/login']), 1200);
      },
      error: (err) => { this.error = this.errMsg(err, "Erreur lors de l'inscription"); this.loading = false; }
    });
  }

  submitAgence() {
    if (this.agenceForm.invalid) { this.agenceForm.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    const fd = this.buildFormData(this.agenceForm.value, ['logo']);
    this.auth.registerAgency(fd).subscribe({
      next: () => {
        this.success = 'Agence créée ! En attente de validation par un administrateur.';
        this.loading = false;
        setTimeout(() => this.router.navigate(['/auth/login']), 1800);
      },
      error: (err) => { this.error = this.errMsg(err, "Erreur lors de l'inscription"); this.loading = false; }
    });
  }
}
