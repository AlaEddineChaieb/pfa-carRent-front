import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { VehicleService, AuthService } from '../../core/services/api.services';
import { GOUVERNORATS } from '../../core/models';

// ================= FORMULAIRE VEHICULE (ajout + modification) =================
@Component({
  selector: 'app-vehicle-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
  <div class="page" style="max-width:920px">
    <div class="page-header">
      <h1><i class="fas" [ngClass]="id ? 'fa-edit' : 'fa-plus-circle'"></i> {{ id ? 'Modifier le véhicule' : 'Ajouter un véhicule' }}</h1>
      <a routerLink="/agence/vehicules" class="btn btn-ghost btn-sm"><i class="fas fa-arrow-left"></i> Retour</a>
    </div>

    <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-triangle"></i> {{ error }}</div>
    <div class="alert success" *ngIf="success"><i class="fas fa-check-circle"></i> {{ success }}</div>
    <div class="state-message" *ngIf="loadingInit"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>

    <form class="card" [formGroup]="form" (ngSubmit)="submit()" *ngIf="!loadingInit">
      <p class="alert info" style="margin-bottom:1.1rem"><i class="fas fa-magic"></i>
        La disponibilité est gérée automatiquement selon les réservations — plus besoin de changer le statut à la main.</p>
      <div class="form-grid">
        <div class="form-group"><label>Marque *</label><input formControlName="brand" placeholder="Toyota">
          <small class="err" *ngIf="inv('brand')">Requis</small></div>
        <div class="form-group"><label>Modèle *</label><input formControlName="model" placeholder="Corolla">
          <small class="err" *ngIf="inv('model')">Requis</small></div>
        <div class="form-group"><label>Année *</label><input type="number" formControlName="year"></div>
        <div class="form-group"><label>Immatriculation *</label><input formControlName="plateNumber" placeholder="123 TUN 4567">
          <small class="err" *ngIf="inv('plateNumber')">Requis</small></div>
        <div class="form-group"><label>Kilométrage</label><input type="number" formControlName="mileage"></div>
        <div class="form-group"><label>Carburant *</label>
          <select formControlName="fuelType">
            <option value="essence">Essence</option><option value="diesel">Diesel</option>
            <option value="hybride">Hybride</option><option value="electrique">Électrique</option>
          </select></div>
        <div class="form-group"><label>Transmission *</label>
          <select formControlName="transmission">
            <option value="manuelle">Manuelle</option><option value="automatique">Automatique</option>
          </select></div>
        <div class="form-group"><label>Places *</label><input type="number" formControlName="seats"></div>
        <div class="form-group"><label>Couleur</label><input formControlName="color"></div>
        <div class="form-group"><label>Prix / jour (TND) *</label><input type="number" formControlName="pricePerDay">
          <small class="err" *ngIf="inv('pricePerDay')">Min 1 TND</small></div>
        <div class="form-group"><label>Caution (TND)</label><input type="number" formControlName="caution"></div>
        <div class="form-group"><label>Gouvernorat <small style="color:var(--muted)">(par défaut : celui de l'agence)</small></label>
          <select formControlName="gouvernorat">
            <option value="">—</option>
            <option *ngFor="let g of gouvernorats" [value]="g">{{ g }}</option>
          </select></div>
        <div class="form-group"><label>Ville</label><input formControlName="ville" placeholder="Jemmel, La Marsa..."></div>
        <div class="form-group"><label>Catégorie</label>
          <select formControlName="category">
            <option value="">—</option><option value="citadine">Citadine</option>
            <option value="berline">Berline</option><option value="suv">SUV</option>
            <option value="utilitaire">Utilitaire</option><option value="luxe">Luxe</option>
          </select></div>
        <div class="form-group full">
          <label>Photos du véhicule (max 5)</label>
          <input type="file" accept="image/*" multiple (change)="onFiles($event)">
          <small style="color:var(--muted)" *ngIf="photoFiles.length">{{ photoFiles.length }} photo(s) sélectionnée(s)</small>
          <small style="color:var(--muted)" *ngIf="!photoFiles.length && existingPhotos.length">Photos actuelles conservées si aucun nouveau fichier</small>
        </div>
        <div class="form-group full" style="flex-direction:row;gap:.6rem" *ngIf="previews.length">
          <img *ngFor="let p of previews" [src]="p" style="width:110px;height:78px;object-fit:cover;border-radius:.5rem;border:1px solid var(--border)">
        </div>
        <div class="form-group full"><label>Description</label>
          <textarea rows="3" formControlName="description"></textarea></div>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-gold" [disabled]="saving">
          <i class="fas" [ngClass]="saving ? 'fa-spinner fa-spin' : 'fa-save'"></i>
          {{ saving ? 'Enregistrement...' : (id ? 'Mettre à jour' : 'Enregistrer') }}
        </button>
      </div>
    </form>
  </div>
  `
})
export class VehicleFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private vs = inject(VehicleService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  id = ''; loadingInit = false; saving = false; error = ''; success = '';
  photoFiles: File[] = []; previews: string[] = []; existingPhotos: string[] = [];
  gouvernorats = GOUVERNORATS;

  form = this.fb.group({
    brand: ['', Validators.required], model: ['', Validators.required],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1980)]],
    plateNumber: ['', Validators.required], mileage: [0],
    fuelType: ['essence', Validators.required], transmission: ['manuelle', Validators.required],
    seats: [5, [Validators.required, Validators.min(1)]], color: [''],
    pricePerDay: [0, [Validators.required, Validators.min(1)]], caution: [0],
    category: [''], gouvernorat: [''], ville: [''], description: ['']
  });

  onFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []).slice(0, 5);
    // Contrôle 5 MB par fichier (limite backend)
    const tooBig = files.find((f) => f.size > 5 * 1024 * 1024);
    if (tooBig) { this.error = `"${tooBig.name}" dépasse 5 MB`; input.value = ''; return; }
    this.error = '';
    this.photoFiles = files;
    this.previews = [];
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => this.previews.push(reader.result as string);
      reader.readAsDataURL(f);
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    // Nouveau véhicule : préremplir l'emplacement avec celui de l'agence
    if (!this.id) {
      const u: any = this.auth.user;
      this.form.patchValue({ gouvernorat: u?.gouvernorat || '', ville: u?.ville || '' });
    }
    if (this.id) {
      this.loadingInit = true;
      this.vs.get(this.id).subscribe({
        next: (v) => {
          this.form.patchValue(v as any);
          this.existingPhotos = v.photos || [];
          this.loadingInit = false;
        },
        error: (err) => { this.error = err.error?.message || 'Véhicule introuvable'; this.loadingInit = false; }
      });
    }
  }

  inv(name: string) { const c = this.form.get(name); return c?.touched && c?.invalid; }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true; this.error = '';
    // Envoi en multipart : champs + fichiers photos
    const fd = new FormData();
    const values = this.form.value as any;
    Object.keys(values).forEach((k) => {
      if (values[k] !== null && values[k] !== undefined && values[k] !== '') fd.append(k, values[k]);
    });
    this.photoFiles.forEach((f) => fd.append('photos', f));
    const req = this.id ? this.vs.update(this.id, fd) : this.vs.create(fd);
    req.subscribe({
      next: () => {
        this.success = this.id ? 'Véhicule mis à jour !' : 'Véhicule ajouté !';
        this.saving = false;
        setTimeout(() => this.router.navigate(['/agence/vehicules']), 800);
      },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.saving = false; }
    });
  }
}
