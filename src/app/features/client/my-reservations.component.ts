import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReservationService, PaymentService, RefundService, ReviewService } from '../../core/services/api.services';
import { Reservation } from '../../core/models';
import { StateComponent } from '../../shared/state.component';
import { LabelPipe, BadgePipe } from '../../core/pipes';

// ================= MES RESERVATIONS (client) =================
// Actions : annuler, payer, demander un remboursement, laisser un avis, contacter l'agence
@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StateComponent, LabelPipe, BadgePipe],
  template: `
  <div class="page">
    <div class="page-header"><h1><i class="fas fa-calendar-alt"></i> Mes réservations</h1></div>

    <div class="alert success" *ngIf="feedback"><i class="fas fa-check-circle"></i> {{ feedback }}</div>
    <div class="alert info" *ngIf="hasAccepted">
      <i class="fas fa-credit-card"></i> L'agence a accepté votre réservation — <strong>payez en ligne pour la confirmer définitivement</strong>.
    </div>
    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucune réservation pour le moment" emptyIcon="fa-calendar"></app-state>

    <div class="table-container" *ngIf="!loading && list.length > 0">
      <table class="table">
        <thead><tr><th>Réf.</th><th>Véhicule</th><th>Dates</th><th>Prix</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let r of list">
            <td>{{ r.reference }}</td>
            <td>{{ r.vehicle?.brand }} {{ r.vehicle?.model }}<br><small style="color:var(--muted)">{{ r.vehicle?.plateNumber }}</small></td>
            <td>{{ r.startDate | date:'dd/MM/yy' }} → {{ r.endDate | date:'dd/MM/yy' }}</td>
            <td style="color:var(--gold);font-weight:700">{{ r.totalPrice }} TND</td>
            <td><span [class]="r.status | badge">{{ r.status | label }}</span></td>
            <td class="actions">
              <button class="btn btn-gold btn-sm" *ngIf="r.status==='accepted'" (click)="openPay(r)" title="Payer en ligne pour confirmer">
                <i class="fas fa-credit-card"></i> Payer</button>
              <button class="btn btn-ghost btn-sm" *ngIf="r.status==='finished'" (click)="openReview(r)" title="Laisser un avis">
                <i class="fas fa-star"></i></button>
              <button class="btn btn-ghost btn-sm" *ngIf="r.status==='cancelled' || r.status==='finished'" (click)="openRefund(r)" title="Demander un remboursement">
                <i class="fas fa-undo"></i></button>
              <a class="btn btn-ghost btn-sm" [routerLink]="['/client/messages', agencyId(r)]" *ngIf="agencyId(r)" title="Contacter l'agence">
                <i class="fas fa-comments"></i></a>
              <button class="btn btn-danger btn-sm" *ngIf="r.status==='pending' || r.status==='accepted' || r.status==='confirmed'" (click)="cancel(r)" title="Annuler">
                <i class="fas fa-times"></i></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- MODALE PAIEMENT EN LIGNE (carte) -->
    <div class="modal-backdrop" *ngIf="payTarget" (click)="payTarget=undefined">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3><i class="fas fa-credit-card"></i> Paiement en ligne — {{ payTarget.reference }}</h3>
        <p style="text-align:center;font-size:1.5rem;font-weight:800;color:var(--gold);margin-bottom:1.1rem">
          {{ payTarget.totalPrice }} TND</p>
        <div class="form-group"><label>Numéro de carte</label>
          <input [(ngModel)]="card.number" placeholder="4242 4242 4242 4242" maxlength="19"></div>
        <div class="form-group" style="margin-top:.8rem"><label>Titulaire</label>
          <input [(ngModel)]="card.holder" placeholder="NOM PRÉNOM"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin-top:.8rem">
          <div class="form-group"><label>Expiration</label><input [(ngModel)]="card.expiry" placeholder="MM/AA" maxlength="5"></div>
          <div class="form-group"><label>CVV</label><input [(ngModel)]="card.cvv" placeholder="123" maxlength="3"></div>
        </div>
        <p style="font-size:.72rem;color:var(--muted);margin-top:.7rem"><i class="fas fa-lock" style="color:var(--gold)"></i>
          Paiement sécurisé (démonstration — aucune carte réelle n'est débitée)</p>
        <div class="alert error" *ngIf="modalError" style="margin-top:.9rem">{{ modalError }}</div>
        <div class="form-actions">
          <button class="btn btn-ghost" (click)="payTarget=undefined">Annuler</button>
          <button class="btn btn-gold" (click)="pay()" [disabled]="acting">
            <i class="fas" [ngClass]="acting ? 'fa-spinner fa-spin' : 'fa-lock'"></i> Payer {{ payTarget.totalPrice }} TND</button>
        </div>
      </div>
    </div>

    <!-- MODALE REMBOURSEMENT -->
    <div class="modal-backdrop" *ngIf="refundTarget" (click)="refundTarget=undefined">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3><i class="fas fa-undo"></i> Remboursement — {{ refundTarget.reference }}</h3>
        <div class="form-group"><label>Montant (TND)</label><input type="number" [(ngModel)]="refundAmount"></div>
        <div class="form-group" style="margin-top:.8rem"><label>Motif</label>
          <textarea rows="3" [(ngModel)]="refundReason" placeholder="Expliquez votre demande..."></textarea></div>
        <div class="alert error" *ngIf="modalError" style="margin-top:.9rem">{{ modalError }}</div>
        <div class="form-actions">
          <button class="btn btn-ghost" (click)="refundTarget=undefined">Annuler</button>
          <button class="btn btn-gold" (click)="refund()" [disabled]="acting"><i class="fas fa-paper-plane"></i> Envoyer</button>
        </div>
      </div>
    </div>

    <!-- MODALE AVIS -->
    <div class="modal-backdrop" *ngIf="reviewTarget" (click)="reviewTarget=undefined">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3><i class="fas fa-star"></i> Votre avis — {{ reviewTarget.vehicle?.brand }} {{ reviewTarget.vehicle?.model }}</h3>
        <div class="stars" style="margin-bottom:1rem">
          <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.off]="s > rating" (click)="rating = s"></i>
        </div>
        <div class="form-group"><label>Commentaire</label>
          <textarea rows="3" [(ngModel)]="reviewComment" placeholder="Partagez votre expérience..."></textarea></div>
        <div class="alert error" *ngIf="modalError" style="margin-top:.9rem">{{ modalError }}</div>
        <div class="form-actions">
          <button class="btn btn-ghost" (click)="reviewTarget=undefined">Annuler</button>
          <button class="btn btn-gold" (click)="review()" [disabled]="acting"><i class="fas fa-paper-plane"></i> Publier</button>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`.actions { display:flex; gap:.35rem; flex-wrap:wrap; }`]
})
export class MyReservationsComponent implements OnInit {
  private reservations = inject(ReservationService);
  private payments = inject(PaymentService);
  private refunds = inject(RefundService);
  private reviews = inject(ReviewService);

  list: Reservation[] = [];
  loading = false; error = ''; feedback = ''; modalError = ''; acting = false;

  payTarget?: Reservation; payAmount = 0; payMethod = 'carte';
  card = { number: '', holder: '', expiry: '', cvv: '' };
  get hasAccepted() { return this.list.some((r) => r.status === 'accepted'); }
  refundTarget?: Reservation; refundAmount = 0; refundReason = '';
  reviewTarget?: Reservation; rating = 5; reviewComment = '';

  ngOnInit() { this.load(); }

  load() {
    this.loading = true; this.error = '';
    this.reservations.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur de chargement'; this.loading = false; }
    });
  }

  agencyId(r: Reservation) { return typeof r.agency === 'string' ? r.agency : r.agency?._id; }

  cancel(r: Reservation) {
    if (!confirm('Annuler cette réservation ?')) return;
    this.reservations.setStatus(r._id!, 'cancelled').subscribe({
      next: () => { this.feedback = 'Réservation annulée'; this.load(); },
      error: (err) => alert(err.error?.message || 'Erreur')
    });
  }

  openPay(r: Reservation) { this.payTarget = r; this.payAmount = r.totalPrice || 0; this.card = { number: '', holder: '', expiry: '', cvv: '' }; this.modalError = ''; }
  pay() {
    // Validation basique de la carte (simulation de passerelle de paiement)
    if (this.card.number.replace(/\s/g, '').length < 16) { this.modalError = 'Numéro de carte invalide (16 chiffres)'; return; }
    if (!this.card.holder.trim()) { this.modalError = 'Nom du titulaire requis'; return; }
    if (!/^\d{2}\/\d{2}$/.test(this.card.expiry)) { this.modalError = 'Expiration au format MM/AA'; return; }
    if (this.card.cvv.length !== 3) { this.modalError = 'CVV invalide (3 chiffres)'; return; }
    this.acting = true; this.modalError = '';
    this.payments.create({ reservation: this.payTarget!._id!, amount: this.payAmount, method: this.payMethod }).subscribe({
      next: () => { this.acting = false; this.payTarget = undefined; this.feedback = 'Paiement effectué — réservation confirmée ! 🎉'; this.load(); },
      error: (err) => { this.modalError = err.error?.message || 'Erreur de paiement'; this.acting = false; }
    });
  }

  openRefund(r: Reservation) { this.refundTarget = r; this.refundAmount = r.totalPrice || 0; this.refundReason = ''; this.modalError = ''; }
  refund() {
    if (!this.refundReason) { this.modalError = 'Le motif est requis'; return; }
    this.acting = true; this.modalError = '';
    this.refunds.create({ reservation: this.refundTarget!._id!, amount: this.refundAmount, reason: this.refundReason }).subscribe({
      next: () => { this.acting = false; this.refundTarget = undefined; this.feedback = 'Demande de remboursement envoyée'; },
      error: (err) => { this.modalError = err.error?.message || 'Erreur'; this.acting = false; }
    });
  }

  openReview(r: Reservation) { this.reviewTarget = r; this.rating = 5; this.reviewComment = ''; this.modalError = ''; }
  review() {
    const r = this.reviewTarget!;
    this.acting = true; this.modalError = '';
    this.reviews.create({
      vehicle: r.vehicle?._id || r.vehicle, agency: this.agencyId(r),
      reservation: r._id, rating: this.rating, comment: this.reviewComment
    } as any).subscribe({
      next: () => { this.acting = false; this.reviewTarget = undefined; this.feedback = 'Merci pour votre avis !'; },
      error: (err) => { this.modalError = err.error?.message || 'Erreur'; this.acting = false; }
    });
  }
}
