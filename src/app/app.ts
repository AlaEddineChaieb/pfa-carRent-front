import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SocketService } from './core/services/socket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <router-outlet></router-outlet>
    <div class="toast" *ngIf="toast">
      <i class="fas fa-bell"></i>
      <div>
        <strong>{{ toast.title }}</strong>
        <p *ngIf="toast.message" style="font-size:.8rem;color:var(--muted)">{{ toast.message }}</p>
      </div>
    </div>
  `
})
export class App implements OnInit {
  private socket = inject(SocketService);
  toast: { title: string; message?: string } | null = null;

  ngOnInit() {
    // Connexion temps réel si déjà authentifié
    if (localStorage.getItem('token')) this.socket.connect();
    // Toast sur chaque événement temps réel
    this.socket.event$.subscribe((ev) => {
      const d = ev.data || {};
      // Libellé adapté au type d'événement
      const titles: Record<string, string> = {
        'reservation:new': 'Nouvelle réservation reçue !',
        'reservation:status': 'Votre réservation a changé de statut',
        'reservation:paid': 'Paiement reçu — réservation confirmée',
        'message:new': 'Nouveau message'
      };
      this.toast = {
        title: d.title || titles[ev.type] || 'Nouvelle notification',
        message: d.message || (d.reference ? `Référence ${d.reference}` : d.content || '')
      };
      setTimeout(() => (this.toast = null), 4500);
    });
  }
}
