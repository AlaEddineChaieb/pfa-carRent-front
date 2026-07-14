import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VehicleService, ReservationService, TarifService, ReviewService, AuthService } from '../../core/services/api.services';
import { Vehicle, Review, Tarif } from '../../core/models';
import { LabelPipe } from '../../core/pipes';
import { StateComponent } from '../../shared/state.component';

@Component({
  selector: 'app-vehicle-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LabelPipe, StateComponent],
  template: `
  <div class="page" style="max-width:1080px;margin:0 auto;">
    <app-state [loading]="loading" [error]="error"></app-state>

    <ng-container *ngIf="v && !loading">
      <a routerLink="/vehicules" style="font-size:.85rem"><i class="fas fa-arrow-left"></i> Retour aux véhicules</a>

      <div class="detail-grid">
        <!-- Colonne gauche : photo + infos -->
        <div>
          <img class="main-photo" [src]="vs.photo(v.photos?.[0])" [alt]="v.brand">
          <div class="card" style="margin-top:1.2rem">
            <h1>{{ v.brand }} {{ v.model }} <small style="color:var(--muted);font-size:1rem">{{ v.year }}</small></h1>
            <p style="color:var(--muted);margin:.6rem 0 1rem" *ngIf="v.description">{{ v.description }}</p>
            <div class="specs">
              <span><i class="fas fa-gas-pump"></i> {{ v.fuelType | label }}</span>
              <span><i class="fas fa-cogs"></i> {{ v.transmission | label }}</span>
              <span><i class="fas fa-users"></i> {{ v.seats }} places</span>
              <span><i class="fas fa-palette"></i> {{ v.color || '—' }}</span>
              <span><i class="fas fa-road"></i> {{ v.mileage | number }} km</span>
              <span *ngIf="v.category"><i class="fas fa-tag"></i> {{ v.category }}</span>
              <span *ngIf="v.gouvernorat || v.ville"><i class="fas fa-map-marker-alt"></i> {{ v.ville }}{{ v.ville && v.gouvernorat ? ', ' : '' }}{{ v.gouvernorat }}</span>
            </div>
            <p style="margin-top:1rem;font-size:.85rem;color:var(--muted)" *ngIf="v.agency?.agencyName">
              <i class="fas fa-building" style="color:var(--gold)"></i> Proposé par <strong>{{ v.agency.agencyName }}</strong>
              <span *ngIf="v.agency.ville || v.agency.gouvernorat"> — <i class="fas fa-map-marker-alt" style="color:var(--gold)"></i> {{ v.agency.ville }}{{ v.agency.ville && v.agency.gouvernorat ? ', ' : '' }}{{ v.agency.gouvernorat }}</span>
              <span *ngIf="v.agency.phone"> · <i class="fas fa-phone" style="color:var(--gold)"></i> {{ v.agency.phone }}</span>
            </p>
          </div>

          <!-- Avis -->
          <div class="card" style="margin-top:1.2rem">
            <h3 style="margin-bottom:1rem"><i class="fas fa-star" style="color:var(--gold)"></i> Avis clients
              <span class="badge gold" *ngIf="reviews.length">{{ avgRating | number:'1.1-1' }}/5 — {{ reviews.length }} avis</span>
            </h3>
            <p class="state-message" *ngIf="reviews.length === 0" style="padding:1.2rem">Aucun avis pour le moment</p>
            <div class="review" *ngFor="let r of reviews">
              <div class="stars"><i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.off]="s > r.rating"></i></div>
              <p>{{ r.comment }}</p>
              <small>{{ r.client?.firstName }} {{ r.client?.lastName }} — {{ r.createdAt | date:'dd/MM/yyyy' }}</small>
            </div>
          </div>
        </div>

        <!-- Colonne droite : réservation -->
        <div class="card booking">
          <p class="price">{{ v.pricePerDay }} <small>TND / jour</small></p>
          <p style="font-size:.8rem;color:var(--muted)" *ngIf="v.caution">Caution : {{ v.caution }} TND</p>
          <hr style="border-color:var(--border);margin:1rem 0">
          <div class="form-group"><label>Date de début</label><input type="date" [(ngModel)]="startDate" [min]="today" (change)="estimate()"></div>
          <div class="form-group" style="margin-top:.8rem"><label>Date de fin</label><input type="date" [(ngModel)]="endDate" [min]="startDate || today" (change)="estimate()"></div>

          <div class="estimate" *ngIf="estimation">
            <p><span>Durée</span><strong>{{ estimation.jours }} jour(s)</strong></p>
            <p class="total"><span>Total estimé</span><strong>{{ estimation.total }} TND</strong></p>
          </div>

          <div class="alert error" *ngIf="bookError" style="margin-top:1rem">{{ bookError }}</div>
          <div class="alert success" *ngIf="bookSuccess" style="margin-top:1rem">{{ bookSuccess }}</div>

          <button class="btn btn-gold" style="width:100%;justify-content:center;margin-top:1.1rem"
                  (click)="reserve()" [disabled]="booking">
            <i class="fas" [ngClass]="booking ? 'fa-spinner fa-spin' : 'fa-calendar-check'"></i>
            {{ booking ? 'Réservation...' : 'Réserver maintenant' }}
          </button>
          <p style="font-size:.75rem;color:var(--muted);margin-top:.7rem;text-align:center" *ngIf="!auth.isLoggedIn">
            Vous devrez vous connecter pour finaliser
          </p>
        </div>
      </div>
    </ng-container>
  </div>
  `,
  styles: [`
    .detail-grid { display:grid; grid-template-columns: 1fr 330px; gap:1.4rem; margin-top:1rem; }
    @media (max-width:900px){ .detail-grid { grid-template-columns:1fr; } }
    .main-photo { width:100%; height:330px; object-fit:cover; border-radius:1rem; }
    .specs { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:.7rem; font-size:.85rem; color:var(--muted); }
    .specs i { color:var(--gold); margin-right:.4rem; }
    .booking { position:sticky; top:80px; height:fit-content; }
    .booking .price { color:var(--gold); font-size:1.7rem; font-weight:800; }
    .booking .price small { color:var(--muted); font-size:.85rem; font-weight:400; }
    .estimate { margin-top:1rem; background:var(--bg-dark); border-radius:.7rem; padding:.9rem 1rem; }
    .estimate p { display:flex; justify-content:space-between; font-size:.85rem; color:var(--muted); margin-bottom:.4rem; }
    .estimate .total strong { color:var(--gold); font-size:1.05rem; }
    .review { border-top:1px solid var(--border); padding:.9rem 0; }
    .review p { font-size:.88rem; margin:.35rem 0; }
    .review small { color:var(--muted); font-size:.75rem; }
  `]
})
export class VehicleDetailComponent implements OnInit {
  vs = inject(VehicleService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reservations = inject(ReservationService);
  private tarifs = inject(TarifService);
  private reviewsSvc = inject(ReviewService);

  v?: Vehicle; reviews: Review[] = []; tarif?: Tarif;
  loading = false; error = '';
  startDate = ''; endDate = '';
  estimation?: { jours: number; total: number };
  booking = false; bookError = ''; bookSuccess = '';
  today = new Date().toISOString().split('T')[0];

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    // Dates préremplies depuis la page de recherche
    const qp = this.route.snapshot.queryParams;
    if (qp['startDate']) this.startDate = qp['startDate'];
    if (qp['endDate']) { this.endDate = qp['endDate']; setTimeout(() => this.estimate()); }
    this.loading = true;
    this.vs.get(id).subscribe({
      next: (v) => { this.v = v; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Véhicule introuvable'; this.loading = false; }
    });
    this.reviewsSvc.byVehicle(id).subscribe({ next: (r) => (this.reviews = r), error: () => {} });
    this.tarifs.byVehicle(id).subscribe({ next: (t) => (this.tarif = t), error: () => {} });
  }

  get avgRating() {
    return this.reviews.length ? this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length : 0;
  }

  // Estimation du prix : tarif avancé si dispo, sinon prix/jour simple
  estimate() {
    this.estimation = undefined;
    if (!this.startDate || !this.endDate || !this.v) return;
    const jours = Math.ceil((+new Date(this.endDate) - +new Date(this.startDate)) / 86400000);
    if (jours <= 0) return;
    if (this.tarif) {
      this.tarifs.calculer(this.v._id!, { dateDebut: this.startDate, dateFin: this.endDate }).subscribe({
        next: (r) => (this.estimation = { jours: r.jours, total: r.total }),
        error: () => (this.estimation = { jours, total: jours * this.v!.pricePerDay })
      });
    } else {
      this.estimation = { jours, total: jours * this.v.pricePerDay };
    }
  }

  reserve() {
    this.bookError = ''; this.bookSuccess = '';
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login'], { queryParams: { redirect: this.router.url } });
      return;
    }
    if (this.auth.user?.role !== 'client') {
      this.bookError = 'Seul un compte client peut réserver un véhicule.'; return;
    }
    if (!this.startDate || !this.endDate) {
      this.bookError = 'Choisissez les dates de début et de fin.'; return;
    }
    this.booking = true;
    this.reservations.create({ vehicle: this.v!._id!, startDate: this.startDate, endDate: this.endDate }).subscribe({
      next: () => {
        this.bookSuccess = "Réservation envoyée ! L'agence va la confirmer.";
        this.booking = false;
        setTimeout(() => this.router.navigate(['/client/reservations']), 1200);
      },
      error: (err) => { this.bookError = err.error?.message || 'Erreur lors de la réservation'; this.booking = false; }
    });
  }
}
