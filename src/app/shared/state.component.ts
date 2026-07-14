import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

// Composant d'état réutilisable : loading / erreur / vide
@Component({
  selector: 'app-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="state-message" *ngIf="loading">
      <i class="fas fa-spinner fa-spin"></i> {{ loadingText }}
    </div>
    <div class="alert error" *ngIf="error && !loading">
      <i class="fas fa-exclamation-triangle"></i> {{ error }}
    </div>
    <div class="state-message" *ngIf="!loading && !error && empty">
      <i class="fas" [ngClass]="emptyIcon"></i> {{ emptyText }}
    </div>
  `
})
export class StateComponent {
  @Input() loading = false;
  @Input() error = '';
  @Input() empty = false;
  @Input() loadingText = 'Chargement...';
  @Input() emptyText = 'Aucune donnée pour le moment';
  @Input() emptyIcon = 'fa-inbox';
}
