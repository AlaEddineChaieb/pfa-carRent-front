import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../core/services/api.services';
import { Notif } from '../core/models';
import { StateComponent } from './state.component';

// ================= NOTIFICATIONS (partagé client / agence / admin) =================
@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, StateComponent],
  template: `
  <div class="page">
    <div class="page-header">
      <h1><i class="fas fa-bell"></i> Notifications</h1>
      <button class="btn btn-ghost btn-sm" (click)="markAll()" *ngIf="hasUnread"><i class="fas fa-check-double"></i> Tout marquer lu</button>
    </div>

    <app-state [loading]="loading" [error]="error" [empty]="list.length===0"
      emptyText="Aucune notification" emptyIcon="fa-bell-slash"></app-state>

    <div class="notif-list" *ngIf="!loading">
      <div class="notif" *ngFor="let n of list" [class.unread]="!n.isRead" (click)="read(n)">
        <div class="notif-icon"><i class="fas fa-bell"></i></div>
        <div class="notif-body">
          <strong>{{ n.title }}</strong>
          <p *ngIf="n.message">{{ n.message }}</p>
          <small>{{ n.createdAt | date:'dd/MM/yyyy HH:mm' }}</small>
        </div>
        <span class="dot" *ngIf="!n.isRead"></span>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .notif-list { display:flex; flex-direction:column; gap:.6rem; }
    .notif { background:var(--card); border-radius:.8rem; padding:.95rem 1.1rem; display:flex; gap:.9rem; align-items:flex-start; cursor:pointer; border:1px solid transparent; }
    .notif.unread { border-color:rgba(212,175,55,.4); }
    .notif-icon { width:38px; height:38px; border-radius:.6rem; background:rgba(212,175,55,.12); color:var(--gold); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .notif-body strong { font-size:.9rem; }
    .notif-body p { color:var(--muted); font-size:.82rem; margin-top:.2rem; }
    .notif-body small { color:var(--muted); font-size:.72rem; }
    .dot { width:9px; height:9px; background:var(--gold); border-radius:50%; margin-left:auto; margin-top:.4rem; flex-shrink:0; }
  `]
})
export class NotificationsComponent implements OnInit {
  private svc = inject(NotificationService);
  list: Notif[] = []; loading = false; error = '';

  ngOnInit() { this.load(); }
  get hasUnread() { return this.list.some((n) => !n.isRead); }

  load() {
    this.loading = true;
    this.svc.list().subscribe({
      next: (l) => { this.list = l; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Erreur'; this.loading = false; }
    });
  }
  read(n: Notif) {
    if (n.isRead) return;
    this.svc.markRead(n._id).subscribe({ next: () => (n.isRead = true), error: () => {} });
  }
  markAll() { this.svc.markAll().subscribe({ next: () => this.list.forEach((n) => (n.isRead = true)), error: () => {} }); }
}
