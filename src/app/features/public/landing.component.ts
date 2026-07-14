import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../core/services/api.services';
import { Vehicle, GOUVERNORATS } from '../../core/models';
import { LabelPipe } from '../../core/pipes';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LabelPipe],
  template: `
  <!-- HERO -->
  <section class="hero">
    <div class="hero-content">
      <h1>Louez la voiture <span>parfaite</span> pour chaque trajet</h1>
      <p>Des centaines de véhicules d'agences vérifiées, partout en Tunisie. Réservation en ligne en 2 minutes.</p>
      <div class="search-box">
        <div class="sb-field">
          <label><i class="fas fa-calendar"></i> Début</label>
          <input type="date" [(ngModel)]="startDate">
        </div>
        <div class="sb-field">
          <label><i class="fas fa-calendar"></i> Fin</label>
          <input type="date" [(ngModel)]="endDate">
        </div>
        <div class="sb-field">
          <label><i class="fas fa-map-marker-alt"></i> Gouvernorat</label>
          <select [(ngModel)]="gouvernorat">
            <option value="">Tous</option>
            <option *ngFor="let g of gouvernorats" [value]="g">{{ g }}</option>
          </select>
        </div>
        <div class="sb-field">
          <label><i class="fas fa-tag"></i> Catégorie</label>
          <select [(ngModel)]="category">
            <option value="">Toutes</option>
            <option value="citadine">Citadine</option>
            <option value="berline">Berline</option>
            <option value="suv">SUV</option>
            <option value="luxe">Luxe</option>
          </select>
        </div>
        <div class="sb-field">
          <label><i class="fas fa-coins"></i> Budget max/jour</label>
          <input type="number" [(ngModel)]="maxPrice" placeholder="200 TND">
        </div>
        <button class="btn btn-gold" (click)="search()"><i class="fas fa-search"></i> Rechercher</button>
      </div>
    </div>
  </section>

  <!-- VEHICULES POPULAIRES (données réelles) -->
  <section class="section">
    <h2>Véhicules <span>populaires</span></h2>
    <p class="sub">Les meilleures offres disponibles en ce moment</p>
    <div class="cars-grid" *ngIf="popular.length > 0">
      <div class="car-card" *ngFor="let v of popular">
        <img [src]="vs.photo(v.photos?.[0])" [alt]="v.brand">
        <div class="car-body">
          <h3>{{ v.brand }} {{ v.model }}</h3>
          <div class="agency-line" *ngIf="v.agency?.agencyName">
            <img [src]="vs.photo(v.agency.logo)" alt="logo">
            <span>{{ v.agency.agencyName }}</span>
          </div>
          <div class="car-specs">
            <span><i class="fas fa-gas-pump"></i> {{ v.fuelType | label }}</span>
            <span><i class="fas fa-cogs"></i> {{ v.transmission | label }}</span>
            <span><i class="fas fa-users"></i> {{ v.seats }} places</span>
          </div>
          <div class="car-foot">
            <p class="price">{{ v.pricePerDay }} <small>TND/jour</small></p>
            <a [routerLink]="['/vehicules', v._id]" class="btn btn-gold btn-sm">Réserver</a>
          </div>
        </div>
      </div>
    </div>
    <div class="state-message" *ngIf="popular.length === 0">
      <i class="fas fa-car"></i> Les véhicules seront affichés dès qu'une agence en publie.
    </div>
    <div style="text-align:center;margin-top:1.6rem">
      <a routerLink="/vehicules" class="btn btn-outline">Voir tous les véhicules <i class="fas fa-arrow-right"></i></a>
    </div>
  </section>

  <!-- COMMENT CA MARCHE -->
  <section class="section how">
    <h2>Comment ça <span>marche</span> ?</h2>
    <div class="steps">
      <div class="step"><div class="step-icon"><i class="fas fa-search"></i></div><h3>1. Cherchez</h3><p>Comparez les véhicules par prix, catégorie et équipements.</p></div>
      <div class="step"><div class="step-icon"><i class="fas fa-calendar-check"></i></div><h3>2. Réservez</h3><p>Choisissez vos dates, le prix est calculé instantanément.</p></div>
      <div class="step"><div class="step-icon"><i class="fas fa-key"></i></div><h3>3. Roulez</h3><p>L'agence confirme et vous récupérez les clés.</p></div>
    </div>
  </section>

  <!-- PARTENAIRE -->
  <section class="section partner card">
    <div>
      <h2>Vous êtes une <span>agence</span> ?</h2>
      <p class="sub">Publiez votre flotte, gérez vos réservations, suivez vos revenus — tout au même endroit.</p>
    </div>
    <a routerLink="/auth/register" [queryParams]="{type:'agence'}" class="btn btn-gold">Devenir partenaire</a>
  </section>
  `,
  styles: [`
    .hero { min-height:520px; display:flex; align-items:center; padding:3rem 2rem;
      background: linear-gradient(rgba(11,17,32,.82), rgba(11,17,32,.94)), url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&auto=format') center/cover; }
    .hero-content { max-width:820px; margin:0 auto; text-align:center; }
    .hero h1 { font-size:2.6rem; line-height:1.2; margin-bottom:1rem; }
    .hero h1 span, h2 span { color:var(--gold); }
    .hero p { color:var(--muted); margin-bottom:2rem; }
    .search-box { background:var(--card); border-radius:1rem; padding:1.1rem; display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:.9rem; align-items:end; text-align:left; }
    .sb-field { display:flex; flex-direction:column; gap:.3rem; }
    .sb-field label { font-size:.74rem; color:var(--muted); font-weight:600; }
    .sb-field label i { color:var(--gold); margin-right:.3rem; }
    .sb-field input, .sb-field select { background:var(--bg-dark); border:1px solid var(--border); border-radius:.5rem; color:var(--text); padding:.55rem .8rem; outline:none; font-family:inherit; }
    .section { padding:3rem 2rem; max-width:1180px; margin:0 auto; }
    .section h2 { font-size:1.7rem; text-align:center; }
    .sub { color:var(--muted); text-align:center; margin:.5rem 0 2rem; }
    .cars-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:1.4rem; }
    .car-card { background:var(--card); border-radius:1rem; overflow:hidden; transition:.25s; }
    .car-card:hover { transform:translateY(-5px); box-shadow:0 12px 30px rgba(0,0,0,.4); }
    .car-card img { width:100%; height:160px; object-fit:cover; }
    .car-body { padding:1rem 1.1rem 1.2rem; }
    .car-body h3 { font-size:1rem; margin-bottom:.6rem; }
    .car-specs { display:flex; gap:.9rem; flex-wrap:wrap; color:var(--muted); font-size:.76rem; margin-bottom:.9rem; }
    .car-specs i { color:var(--gold); margin-right:.25rem; }
    .agency-line { display:flex; align-items:center; gap:.45rem; margin:.35rem 0 .5rem; font-size:.76rem; }
    .agency-line img { width:20px; height:20px; border-radius:50%; object-fit:cover; border:1px solid var(--gold); }
    .car-foot { display:flex; justify-content:space-between; align-items:center; }
    .price { color:var(--gold); font-weight:800; font-size:1.05rem; }
    .price small { color:var(--muted); font-weight:400; }
    .steps { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:1.4rem; margin-top:2rem; }
    .step { background:var(--card); border-radius:1rem; padding:1.6rem; text-align:center; }
    .step-icon { width:56px; height:56px; margin:0 auto 1rem; background:rgba(212,175,55,.12); color:var(--gold); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:1.3rem; }
    .step h3 { font-size:1rem; margin-bottom:.5rem; }
    .step p { color:var(--muted); font-size:.84rem; }
    .partner { display:flex; justify-content:space-between; align-items:center; gap:1.5rem; flex-wrap:wrap; }
    .partner h2, .partner .sub { text-align:left; margin-bottom:.4rem; }
  `]
})
export class LandingComponent implements OnInit {
  vs = inject(VehicleService);
  private router = inject(Router);
  popular: Vehicle[] = [];
  gouvernorats = GOUVERNORATS;
  gouvernorat = ''; brand = ''; category = ''; maxPrice?: number; startDate = ''; endDate = '';

  ngOnInit() {
    this.vs.list().subscribe({
      next: (list) => (this.popular = list.slice(0, 4)),
      error: () => {}
    });
  }
  search() {
    const q: any = {};
    if (this.startDate) q.startDate = this.startDate;
    if (this.endDate) q.endDate = this.endDate;
    if (this.gouvernorat) q.gouvernorat = this.gouvernorat;
    if (this.brand) q.brand = this.brand;
    if (this.category) q.category = this.category;
    if (this.maxPrice) q.maxPrice = this.maxPrice;
    this.router.navigate(['/vehicules'], { queryParams: q });
  }
}
